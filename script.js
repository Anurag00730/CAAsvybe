// ==========================================================================
// NAVIGATION & STICKY HEADER
// ==========================================================================
const header = document.querySelector('.header');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.nav-link');

// Sticky header on scroll
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
    highlightActiveLink();
});

// Mobile menu toggle
if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });
}

// Highlight active section link in navigation
function highlightActiveLink() {
    let scrollPos = window.scrollY + 120; // Offset for header height
    
    document.querySelectorAll('section').forEach(section => {
        const id = section.getAttribute('id');
        const offset = section.offsetTop;
        const height = section.offsetHeight;

        if (scrollPos >= offset && scrollPos < offset + height) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${id}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// ==========================================================================
// TRUST BAR STATS COUNTERS
// ==========================================================================
const statsSection = document.querySelector('.stats-section');
const statCounts = document.querySelectorAll('.stat-count');
let countersStarted = false;

const startCounters = () => {
    statCounts.forEach(counter => {
        const target = parseFloat(counter.getAttribute('data-target'));
        const isDecimal = target % 1 !== 0;
        const speed = 1500; // Total animation duration in ms
        const increment = target / (speed / 16); // ~60fps
        let current = 0;

        const updateCount = () => {
            current += increment;
            if (current < target) {
                counter.innerText = isDecimal ? current.toFixed(1) : Math.floor(current);
                requestAnimationFrame(updateCount);
            } else {
                counter.innerText = isDecimal ? target.toFixed(1) : target;
            }
        };
        updateCount();
    });
};

// Intersection Observer for Stats Section
if (statsSection && statCounts.length > 0) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !countersStarted) {
                countersStarted = true;
                startCounters();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    observer.observe(statsSection);
}

// ==========================================================================
// INTERACTIVE TAX ESTIMATOR (INDIA FY 2025-26 / FY 2024-25)
// ==========================================================================
const btnCalculate = document.getElementById('btn-calculate');
const calcIncomeInput = document.getElementById('calc-income');
const calcDeductionsInput = document.getElementById('calc-deductions');
const calcResultsBox = document.getElementById('calc-results-box');
const newRegimeTaxText = document.getElementById('new-regime-tax');
const oldRegimeTaxText = document.getElementById('old-regime-tax');
const resultsVerdict = document.getElementById('results-verdict');
const btnImportData = document.getElementById('btn-import-data');

// Tax Calculation Logic
function calculateIndianTax(income, deductions) {
    // 1. NEW REGIME CALCULATION (FY 2025-26)
    // Standard deduction under new regime is ₹75,000
    const newStdDeduction = 75000;
    const newNetIncome = Math.max(0, income - newStdDeduction);
    let newTax = 0;

    if (newNetIncome <= 700000) {
        // Section 87A rebate applies up to ₹7,00,000 taxable income (Full rebate)
        newTax = 0;
    } else {
        // New Regime Slab rates:
        // Up to 3,00,000: Nil
        // 3,00,001 to 7,00,000: 5% (Max 20,000)
        // 7,00,001 to 10,00,000: 10% (Max 30,000)
        // 10,00,001 to 12,00,000: 15% (Max 30,000)
        // 12,00,001 to 15,00,000: 20% (Max 60,000)
        // Above 15,00,000: 30%
        let remaining = newNetIncome;

        if (remaining > 1500000) {
            newTax += (remaining - 1500000) * 0.30;
            remaining = 1500000;
        }
        if (remaining > 1200000) {
            newTax += (remaining - 1200000) * 0.20;
            remaining = 1200000;
        }
        if (remaining > 1000000) {
            newTax += (remaining - 1000000) * 0.15;
            remaining = 1000000;
        }
        if (remaining > 700000) {
            newTax += (remaining - 700000) * 0.10;
            remaining = 700000;
        }
        if (remaining > 300000) {
            newTax += (remaining - 300000) * 0.05;
        }
    }

    // Add Cess
    const newTaxCess = newTax * 0.04;
    const finalNewTax = Math.round(newTax + newTaxCess);

    // 2. OLD REGIME CALCULATION
    // Standard deduction under old regime is ₹50,000
    const oldStdDeduction = 50000;
    const oldNetIncome = Math.max(0, income - oldStdDeduction - deductions);
    let oldTax = 0;

    if (oldNetIncome <= 500000) {
        // Section 87A rebate applies up to ₹5,00,000 taxable income
        oldTax = 0;
    } else {
        // Old Regime Slab rates:
        // Up to 2,50,000: Nil
        // 2,50,001 to 5,00,000: 5% (Max 12,500)
        // 5,00,001 to 10,00,000: 20% (Max 1,000,000)
        // Above 10,00,000: 30%
        let remaining = oldNetIncome;

        if (remaining > 1000000) {
            oldTax += (remaining - 1000000) * 0.30;
            remaining = 1000000;
        }
        if (remaining > 500000) {
            oldTax += (remaining - 500000) * 0.20;
            remaining = 500000;
        }
        if (remaining > 250000) {
            oldTax += (remaining - 250000) * 0.05;
        }
    }

    const oldTaxCess = oldTax * 0.04;
    const finalOldTax = Math.round(oldTax + oldTaxCess);

    return {
        newRegime: finalNewTax,
        oldRegime: finalOldTax
    };
}

if (btnCalculate) {
    btnCalculate.addEventListener('click', () => {
        const income = parseFloat(calcIncomeInput.value) || 0;
        const deductions = parseFloat(calcDeductionsInput.value) || 0;

        const results = calculateIndianTax(income, deductions);

        // Display results
        newRegimeTaxText.innerText = `₹ ${results.newRegime.toLocaleString('en-IN')}`;
        oldRegimeTaxText.innerText = `₹ ${results.oldRegime.toLocaleString('en-IN')}`;

        const newRegimeCol = document.querySelector('.regime-col.new-regime');
        const oldRegimeCol = document.querySelector('.regime-col.old-regime');

        newRegimeCol.classList.remove('better');
        oldRegimeCol.classList.remove('better');

        let message = '';
        if (results.newRegime < results.oldRegime) {
            newRegimeCol.classList.add('better');
            const diff = results.oldRegime - results.newRegime;
            message = `<i class="fa-solid fa-circle-check text-green"></i> <span>Save <strong>₹${diff.toLocaleString('en-IN')}</strong> by selecting the <strong>New Tax Regime</strong>!</span>`;
        } else if (results.oldRegime < results.newRegime) {
            oldRegimeCol.classList.add('better');
            const diff = results.newRegime - results.oldRegime;
            message = `<i class="fa-solid fa-circle-check text-green"></i> <span>Save <strong>₹${diff.toLocaleString('en-IN')}</strong> by selecting the <strong>Old Tax Regime</strong>!</span>`;
        } else {
            message = `<i class="fa-solid fa-circle-info text-blue"></i> <span>Both regimes result in the <strong>same tax liability</strong>.</span>`;
        }

        resultsVerdict.innerHTML = message;
        calcResultsBox.classList.add('active');
    });
}

// Transfer Calculated stats to Contact Form Message
if (btnImportData) {
    btnImportData.addEventListener('click', () => {
        const income = parseFloat(calcIncomeInput.value) || 0;
        const deductions = parseFloat(calcDeductionsInput.value) || 0;
        const results = calculateIndianTax(income, deductions);

        const serviceSelect = document.getElementById('lead-service');
        const messageTextarea = document.getElementById('lead-message');

        // Autofill Service to ITR
        serviceSelect.value = "Income Tax Return (ITR)";

        // Construct message description
        const summaryText = `I used the Tax Estimator on your website. My financial parameters:
- Gross Annual Income: ₹${income.toLocaleString('en-IN')}
- Declared Deductions: ₹${deductions.toLocaleString('en-IN')}
- Est. New Regime Tax: ₹${results.newRegime.toLocaleString('en-IN')}
- Est. Old Regime Tax: ₹${results.oldRegime.toLocaleString('en-IN')}
Please review my parameters and schedule a tax optimization session.`;

        messageTextarea.value = summaryText;

        // Smooth scroll to the lead form card
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
        
        // Add subtle animation/highlight to the message box
        messageTextarea.classList.add('animated-glow');
        setTimeout(() => {
            messageTextarea.classList.remove('animated-glow');
        }, 1000);
    });
}

// ==========================================================================
// WHATSAPP LEAD FORM SUBMISSION
// ==========================================================================
const leadForm = document.getElementById('lead-form');
const successScreen = document.getElementById('success-screen');
const btnResetForm = document.getElementById('btn-reset-form');

if (leadForm) {
    leadForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('lead-name').value.trim();
        const phone = document.getElementById('lead-phone').value.trim();
        const service = document.getElementById('lead-service').value;
        const query = document.getElementById('lead-message').value.trim();

        // Phone number length check
        if (phone.length !== 10) {
            alert("Please enter a valid 10-digit mobile number.");
            return;
        }

        // Target WhatsApp URL Assembly
        // Target Number: +91 98765 43210 (Firm number)
        const waNumber = "919876543210";
        
        let messageText = `Hello ASvybe Advisory,\n\nI want to consult regarding *${service}*.\n\n*My Details:*\n- *Name:* ${name}\n- *Phone:* ${phone}\n\n`;
        if (query) {
            messageText += `*Query Details:*\n${query}`;
        } else {
            messageText += `Please contact me to discuss my business requirements.`;
        }

        const encodedMessage = encodeURIComponent(messageText);
        const waLink = `https://wa.me/${waNumber}?text=${encodedMessage}`;

        // Hide Form, Show Success Message
        leadForm.classList.add('hidden');
        successScreen.classList.add('active');

        // Redirect to WhatsApp after 1.5 seconds
        setTimeout(() => {
            window.open(waLink, '_blank');
        }, 1200);
    });
}

if (btnResetForm) {
    btnResetForm.addEventListener('click', () => {
        leadForm.reset();
        successScreen.classList.remove('active');
        leadForm.classList.remove('hidden');
    });
}

// ==========================================================================
// BACK TO TOP BUTTON
// ==========================================================================
const backToTopBtn = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
        backToTopBtn.classList.add('active');
    } else {
        backToTopBtn.classList.remove('active');
    }
});
