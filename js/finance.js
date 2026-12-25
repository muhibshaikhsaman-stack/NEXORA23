/* =========================================================
   NEXORA — Money Manager (PKR Personal Finance Tracker)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, save, formatPKR, toast, logActivity } = window.NEXORA;

  let data = load(KEYS.finance, {
    budget: 50000,
    goalName: 'New Laptop Fund',
    goalTarget: 150000,
    goalSaved: 42000,
    transactions: [
      { id: 1, type: 'income', title: 'Freelance Website Project', category: 'Freelance', amount: 45000, date: '2026-12-20' },
      { id: 2, type: 'expense', title: 'Internet & Utilities', category: 'Bills', amount: 6500, date: '2026-12-21' },
      { id: 3, type: 'expense', title: 'Books & Online Course', category: 'Study', amount: 4200, date: '2026-12-22' }
    ]
  });

  let chartInstance = null;
  function persist() { save(KEYS.finance, data); }

  function render() {
    const income = data.transactions.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const expense = data.transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const balance = income - expense;

    document.getElementById('finIncome').textContent = formatPKR(income);
    document.getElementById('finExpense').textContent = formatPKR(expense);
    document.getElementById('finBalance').textContent = formatPKR(balance);
    document.getElementById('finBudget').textContent = formatPKR(data.budget);

    const pct = Math.min(100, Math.round((data.goalSaved / Math.max(1, data.goalTarget)) * 100));
    const goalBar = document.getElementById('goalProgressBar');
    const goalTxt = document.getElementById('goalProgressText');
    if (goalBar) goalBar.style.width = pct + '%';
    if (goalTxt) goalTxt.textContent = `${data.goalName}: ${formatPKR(data.goalSaved)} / ${formatPKR(data.goalTarget)} (${pct}%)`;

    const tbody = document.getElementById('txTableBody');
    if (tbody) {
      tbody.innerHTML = data.transactions
        .map((tx, i) => `
          <tr>
            <td>${tx.date}</td>
            <td><strong>${tx.title}</strong></td>
            <td><span class="badge ${tx.type === 'income' ? 'badge-green' : 'badge-purple'}">${tx.category}</span></td>
            <td style="color:${tx.type === 'income' ? 'var(--success)' : '#f87171'};font-weight:600;">
              ${tx.type === 'income' ? '+' : '−'} ${formatPKR(tx.amount)}
            </td>
            <td><button class="btn btn-danger btn-sm" data-tx-del="${i}">Delete</button></td>
          </tr>
        `)
        .join('');
      tbody.querySelectorAll('[data-tx-del]').forEach((b) => {
        b.addEventListener('click', () => {
          data.transactions.splice(Number(b.dataset.txDel), 1);
          persist();
          render();
          toast('Transaction deleted');
        });
      });
    }

    if (typeof Chart !== 'undefined') {
      const ctx = document.getElementById('financeChart');
      if (ctx) {
        if (chartInstance) chartInstance.destroy();
        chartInstance = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: ['Income', 'Expenses', 'Balance', 'Budget'],
            datasets: [{
              label: 'Amount (PKR)',
              data: [income, expense, Math.max(0, balance), data.budget],
              backgroundColor: ['#10b981', '#ef4444', '#06b6d4', '#8b5cf6'],
              borderRadius: 8
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
              y: { grid: { color: 'rgba(148,163,184,0.12)' }, ticks: { color: '#94a3b8' } },
              x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            }
          }
        });
      }
    }
  }

  document.getElementById('txForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('txType').value;
    const title = document.getElementById('txTitle').value.trim();
    const category = document.getElementById('txCategory').value;
    const amount = Number(document.getElementById('txAmount').value);
    if (!title || amount <= 0) return toast('Enter a valid title and positive PKR amount.', 'error');
    data.transactions.unshift({
      id: Date.now(),
      type,
      title,
      category,
      amount,
      date: new Date().toISOString().slice(0, 10)
    });
    persist();
    render();
    e.target.reset();
    logActivity(`Recorded ${type}: ${title} (${formatPKR(amount)})`);
    toast('Transaction added!', 'success');
  });

  render();
});
