// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

navToggle.addEventListener('click', () => {
  navMenu.classList.toggle('show');
});

navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => navMenu.classList.remove('show'));
});

// Animated stat counters
const statNumbers = document.querySelectorAll('.stat-number');
let statsAnimated = false;

function animateStats() {
  if (statsAnimated) return;
  statsAnimated = true;
  statNumbers.forEach(el => {
    const target = parseInt(el.getAttribute('data-target'), 10);
    const suffix = el.getAttribute('data-suffix') || '';
    let current = 0;
    const duration = 1200;
    const stepTime = 16;
    const steps = duration / stepTime;
    const increment = target / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = Math.round(current) + suffix;
    }, stepTime);
  });
}

const statsSection = document.getElementById('stats');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateStats();
      observer.disconnect();
    }
  });
}, { threshold: 0.3 });

observer.observe(statsSection);

// Fade-up reveal for research cards and module cards
const revealEls = document.querySelectorAll('.research-card, .module-card');
revealEls.forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = (i % 4) * 0.08 + 's';
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealEls.forEach(el => revealObserver.observe(el));

// Coin gauge: fills up when scrolled into view
const coinFill = document.getElementById('coinFill');
if (coinFill) {
  const coinObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        coinFill.classList.add('filled');
        coinObserver.disconnect();
      }
    });
  }, { threshold: 0.4 });
  coinObserver.observe(coinFill);
}

// Timeline: dots pop in as each milestone scrolls into view
const timelineItems = document.querySelectorAll('.timeline-item');
const timelineObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      timelineObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

timelineItems.forEach(item => timelineObserver.observe(item));

// Timeline: gold line "draws" downward as you scroll through it
const timelineEl = document.querySelector('.timeline');
const timelineLineFill = document.getElementById('timelineLineFill');

function updateTimelineLine() {
  if (!timelineEl || !timelineLineFill) return;
  const rect = timelineEl.getBoundingClientRect();
  const viewportMid = window.innerHeight * 0.6;
  const progress = (viewportMid - rect.top) / rect.height;
  const clamped = Math.max(0, Math.min(1, progress));
  timelineLineFill.style.height = (clamped * 100) + '%';
}

window.addEventListener('scroll', updateTimelineLine, { passive: true });
window.addEventListener('resize', updateTimelineLine);
updateTimelineLine();

// Animated bar charts in the findings section
const barFills = document.querySelectorAll('.bar-fill');

function animateBars() {
  barFills.forEach(bar => {
    const percent = bar.getAttribute('data-percent');
    bar.style.width = percent + '%';
  });
}

const findingsSection = document.getElementById('findings');
if (findingsSection) {
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateBars();
        barObserver.disconnect();
      }
    });
  }, { threshold: 0.2 });

  barObserver.observe(findingsSection);
}

// Module toggles: hovering the button reveals the summary (handled in CSS),
// clicking it opens the full module page in a new tab
document.querySelectorAll('.module-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.module-card');
    const href = card.getAttribute('data-href');
    if (href) {
      window.open(href, '_blank');
    }
  });
});

// Signup form
const signupForm = document.getElementById('signupForm');
const emailInput = document.getElementById('emailInput');
const formMessage = document.getElementById('formMessage');

signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = emailInput.value.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    formMessage.textContent = 'Please enter a valid email address.';
    return;
  }

  formMessage.textContent = `Thanks for joining, ${email}! Check your inbox to get started.`;
  signupForm.reset();
});

// Activity tabs
const activityTabs = document.querySelectorAll('.activity-tab');
const activityPanels = document.querySelectorAll('.activity-panel');

activityTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    const target = tab.getAttribute('data-activity');
    activityTabs.forEach(t => t.classList.remove('active'));
    activityPanels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(target).classList.add('active');
  });
});

// Activity fields: load saved values, persist on change, live calculations
const activityFields = document.querySelectorAll('[data-field]');
const STORAGE_KEY = 'herfinance-activities';

function loadActivityData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveActivityData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const savedData = loadActivityData();

activityFields.forEach(field => {
  const key = field.getAttribute('data-field');
  if (savedData[key] !== undefined) {
    field.value = savedData[key];
  }
  field.addEventListener('input', () => {
    const data = loadActivityData();
    data[key] = field.value;
    saveActivityData(data);
    updateCalculations();
  });
});

function num(id) {
  const field = document.querySelector(`[data-field="${id}"]`);
  return field ? (parseFloat(field.value) || 0) : 0;
}

function formatCurrency(value) {
  return '₹' + Math.round(value).toLocaleString('en-IN');
}

function updateCalculations() {
  // Money Map: income total
  const mmIncomeTotal = num('mm-salary') + num('mm-freelance') + num('mm-rental') + num('mm-interest') + num('mm-other-income');
  document.getElementById('mm-income-total').textContent = formatCurrency(mmIncomeTotal);

  // Money Map: expense total
  const mmExpenseTotal = num('mm-rent') + num('mm-groceries') + num('mm-utilities') + num('mm-transport') +
    num('mm-eatingout') + num('mm-shopping') + num('mm-entertainment') + num('mm-healthcare') + num('mm-other-expense');
  document.getElementById('mm-expense-total').textContent = formatCurrency(mmExpenseTotal);

  // Money Map: 50/30/20 targets and gap
  document.getElementById('mm-target-needs').textContent = formatCurrency(mmIncomeTotal * 0.5);
  document.getElementById('mm-target-wants').textContent = formatCurrency(mmIncomeTotal * 0.3);
  document.getElementById('mm-target-savings').textContent = formatCurrency(mmIncomeTotal * 0.2);
  document.getElementById('mm-gap').textContent = formatCurrency(mmIncomeTotal - mmExpenseTotal);

  // Money Map: net worth
  const mmAssets = num('mm-asset-savings') + num('mm-asset-fd') + num('mm-asset-gold') + num('mm-asset-epf') + num('mm-asset-other');
  const mmLiabilities = num('mm-liability-home') + num('mm-liability-personal') + num('mm-liability-cc');
  document.getElementById('mm-networth').textContent = formatCurrency(mmAssets - mmLiabilities);

  // Credit Audit: card utilisation
  const card1Limit = num('ca-card1-limit');
  const card1Outstanding = num('ca-card1-outstanding');
  const card1Util = card1Limit > 0 ? (card1Outstanding / card1Limit) * 100 : 0;
  document.getElementById('ca-card1-util').textContent = Math.round(card1Util) + '%';

  const card2Limit = num('ca-card2-limit');
  const card2Outstanding = num('ca-card2-outstanding');
  const card2Util = card2Limit > 0 ? (card2Outstanding / card2Limit) * 100 : 0;
  document.getElementById('ca-card2-util').textContent = Math.round(card2Util) + '%';

  // Credit Audit: EMI total and percent of income
  const emiTotal = num('ca-home-emi') + num('ca-personal-emi') + num('ca-other-emi');
  document.getElementById('ca-emi-total').textContent = formatCurrency(emiTotal);
  const caIncome = num('ca-monthly-income');
  const emiPercent = caIncome > 0 ? (emiTotal / caIncome) * 100 : 0;
  document.getElementById('ca-emi-percent').textContent = Math.round(emiPercent) + '%';

  // Investment & Loan Blueprint: total investments
  const ibTotal = num('ib-epf') + num('ib-ppf') + num('ib-mf') + num('ib-fd') + num('ib-stocks') + num('ib-gold') + num('ib-other');
  const ibTotalEl = document.getElementById('ib-investment-total');
  if (ibTotalEl) ibTotalEl.textContent = formatCurrency(ibTotal);
}

updateCalculations();

// Activity save buttons
document.querySelectorAll('.activity-save').forEach(btn => {
  btn.addEventListener('click', () => {
    const activityName = btn.getAttribute('data-activity-save');
    const messageEl = document.getElementById(`${activityName}-message`);
    messageEl.textContent = 'Saved! Your answers will be here next time you visit.';
    setTimeout(() => { messageEl.textContent = ''; }, 4000);
  });
});

// Print activity worksheets
document.querySelectorAll('.print-activity').forEach(btn => {
  btn.addEventListener('click', () => {
    window.print();
  });
});

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    const target = document.querySelector(targetId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
