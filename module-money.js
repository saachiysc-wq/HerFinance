function formatRupee(value) {
  return '₹' + Math.round(value).toLocaleString('en-IN');
}

// ---------- Widget 1: 50/30/20 interactive split ----------
(function () {
  const incomeInput = document.getElementById('budgetIncome');
  const needsSlider = document.getElementById('needsSlider');
  const wantsSlider = document.getElementById('wantsSlider');
  const savingsSlider = document.getElementById('savingsSlider');
  if (!incomeInput || !needsSlider || !wantsSlider || !savingsSlider) return;

  const needsPct = document.getElementById('needsPct');
  const wantsPct = document.getElementById('wantsPct');
  const savingsPct = document.getElementById('savingsPct');
  const needsBar = document.getElementById('needsBar');
  const wantsBar = document.getElementById('wantsBar');
  const savingsBar = document.getElementById('savingsBar');
  const needsAmt = document.getElementById('needsAmt');
  const wantsAmt = document.getElementById('wantsAmt');
  const savingsAmt = document.getElementById('savingsAmt');
  const tip = document.getElementById('budgetTip');

  function rebalance(changed) {
    let needs = parseInt(needsSlider.value, 10);
    let wants = parseInt(wantsSlider.value, 10);
    let savings = parseInt(savingsSlider.value, 10);

    const others = ['needs', 'wants', 'savings'].filter(k => k !== changed);
    const values = { needs, wants, savings };
    const remaining = 100 - values[changed];
    const otherSum = others.reduce((sum, k) => sum + values[k], 0);

    if (otherSum === 0) {
      others.forEach(k => { values[k] = Math.floor(remaining / others.length); });
    } else {
      others.forEach(k => { values[k] = Math.round((values[k] / otherSum) * remaining); });
    }

    // Correct rounding drift so the three sliders always total exactly 100
    const total = values.needs + values.wants + values.savings;
    if (total !== 100) {
      values[others[0]] += (100 - total);
    }

    needsSlider.value = values.needs;
    wantsSlider.value = values.wants;
    savingsSlider.value = values.savings;

    render();
  }

  function render() {
    const income = parseFloat(incomeInput.value) || 0;
    const needs = parseInt(needsSlider.value, 10);
    const wants = parseInt(wantsSlider.value, 10);
    const savings = parseInt(savingsSlider.value, 10);

    needsPct.textContent = needs;
    wantsPct.textContent = wants;
    savingsPct.textContent = savings;

    needsBar.style.width = needs + '%';
    wantsBar.style.width = wants + '%';
    savingsBar.style.width = savings + '%';

    needsAmt.textContent = formatRupee(income * needs / 100);
    wantsAmt.textContent = formatRupee(income * wants / 100);
    savingsAmt.textContent = formatRupee(income * savings / 100);

    if (savings < 10) {
      tip.textContent = "Your savings are under 10% — even pushing this to 15-20% will meaningfully change your future. Try moving the Savings slider up a little.";
    } else if (savings < 20) {
      tip.textContent = "You're saving " + savings + "%. The classic target is 20% — see if you can find a little more room in Wants.";
    } else if (needs > 60) {
      tip.textContent = "Your needs are above 60%, which is common in high-rent cities. A 60/20/20 split can work just as well as the textbook 50/30/20 — the savings percentage is what matters most.";
    } else {
      tip.textContent = "Great balance — you're protecting your future at or above the recommended 20% savings rate. Keep this consistent every month.";
    }
  }

  incomeInput.addEventListener('input', render);
  needsSlider.addEventListener('input', () => rebalance('needs'));
  wantsSlider.addEventListener('input', () => rebalance('wants'));
  savingsSlider.addEventListener('input', () => rebalance('savings'));

  render();
})();

// ---------- Widget 2: Savings jar ----------
(function () {
  const monthlyInput = document.getElementById('jarMonthly');
  const monthsSlider = document.getElementById('jarMonths');
  if (!monthlyInput || !monthsSlider) return;

  const monthsVal = document.getElementById('jarMonthsVal');
  const liquid = document.getElementById('jarLiquid');
  const totalEl = document.getElementById('jarTotal');
  const JAR_CAP = 200000; // visual scale cap

  function render() {
    const monthly = parseFloat(monthlyInput.value) || 0;
    const months = parseInt(monthsSlider.value, 10);
    monthsVal.textContent = months;

    const total = monthly * months;
    totalEl.textContent = formatRupee(total);

    const fillPct = Math.min((total / JAR_CAP) * 100, 100);
    liquid.style.height = fillPct + '%';
  }

  monthlyInput.addEventListener('input', render);
  monthsSlider.addEventListener('input', render);
  render();
})();

// ---------- Widget 3: Emergency fund calculator ----------
(function () {
  const expensesInput = document.getElementById('efExpenses');
  const monthsTargetSlider = document.getElementById('efMonthsTarget');
  if (!expensesInput || !monthsTargetSlider) return;

  const monthsTargetVal = document.getElementById('efMonthsTargetVal');
  const savedInput = document.getElementById('efSaved');
  const contributionInput = document.getElementById('efContribution');
  const progressFill = document.getElementById('efProgressFill');
  const resultText = document.getElementById('efResultText');

  function render() {
    const expenses = parseFloat(expensesInput.value) || 0;
    const monthsTarget = parseInt(monthsTargetSlider.value, 10);
    monthsTargetVal.textContent = monthsTarget;

    const saved = parseFloat(savedInput.value) || 0;
    const contribution = parseFloat(contributionInput.value) || 0;

    const target = expenses * monthsTarget;
    const remaining = Math.max(target - saved, 0);
    const progressPct = target > 0 ? Math.min((saved / target) * 100, 100) : 0;

    progressFill.style.width = progressPct + '%';

    if (remaining <= 0) {
      resultText.textContent = "You've reached your full emergency fund target of " + formatRupee(target) + ". Well done — now let this money sit untouched and keep investing elsewhere.";
    } else if (contribution > 0) {
      const monthsToGoal = Math.ceil(remaining / contribution);
      resultText.textContent = "You need " + formatRupee(remaining) + " more to reach your " + formatRupee(target) + " target. At " + formatRupee(contribution) + "/month, you'll get there in " + monthsToGoal + " month" + (monthsToGoal === 1 ? '' : 's') + ".";
    } else {
      resultText.textContent = "You need " + formatRupee(remaining) + " more to reach your " + formatRupee(target) + " target. Add a monthly contribution above to see your timeline.";
    }
  }

  [expensesInput, monthsTargetSlider, savedInput, contributionInput].forEach(el => {
    el.addEventListener('input', render);
  });
  render();
})();

// ---------- Widget 4: Variable income bar chart ----------
(function () {
  const incomeInputs = document.querySelectorAll('.income-month');
  const pctSlider = document.getElementById('incomePct');
  if (!incomeInputs.length || !pctSlider) return;

  const pctVal = document.getElementById('incomePctVal');
  const chart = document.getElementById('incomeChart');
  const totalSavedEl = document.getElementById('incomeTotalSaved');

  function render() {
    const pct = parseInt(pctSlider.value, 10);
    pctVal.textContent = pct;

    const incomes = Array.from(incomeInputs).map(el => parseFloat(el.value) || 0);
    const maxIncome = Math.max(...incomes, 1);
    let totalSaved = 0;

    chart.innerHTML = '';
    incomes.forEach((income, i) => {
      const saved = income * pct / 100;
      totalSaved += saved;
      const heightPct = (income / maxIncome) * 100;

      const bar = document.createElement('div');
      bar.className = 'income-bar';
      bar.innerHTML =
        '<span class="income-bar-label">' + formatRupee(saved) + '</span>' +
        '<div class="income-bar-fill" style="height:' + heightPct + '%"></div>' +
        '<span class="income-bar-month">Month ' + (i + 1) + '</span>';
      chart.appendChild(bar);
    });

    totalSavedEl.textContent = formatRupee(totalSaved);
  }

  incomeInputs.forEach(el => el.addEventListener('input', render));
  pctSlider.addEventListener('input', render);
  render();
})();
