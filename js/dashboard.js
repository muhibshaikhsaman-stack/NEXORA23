/* =========================================================
   NEXORA — Personal Dashboard Logic & Chart.js Analytics
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, formatPKR } = window.NEXORA;

  const tasks = load(KEYS.tasks, []);
  const study = load(KEYS.study, { sessions: 0, minutes: 0, goals: [] });
  const finance = load(KEYS.finance, { transactions: [] });
  const activities = load(KEYS.activities, [
    { text: 'Welcome to NEXORA! Explore AI tools, Study Room & Money Manager.', time: 'Just now' }
  ]);

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done' || t.done).length;
  const studyHours = ((study.minutes || 0) / 60).toFixed(1);
  const monthlyExpenses = (finance.transactions || [])
    .filter((tx) => tx.type === 'expense')
    .reduce((s, tx) => s + Number(tx.amount || 0), 0);

  const score = totalTasks > 0
    ? Math.min(100, Math.round((completedTasks / totalTasks) * 70 + Math.min(30, (study.sessions || 0) * 5)))
    : Math.min(100, 68 + (study.sessions || 0) * 4);

  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('kpiTotalTasks', totalTasks);
  setTxt('kpiCompletedTasks', completedTasks);
  setTxt('kpiStudyHours', studyHours + 'h');
  setTxt('kpiMonthlyExpenses', formatPKR(monthlyExpenses));
  setTxt('kpiScore', score + '%');

  // Recent Activities
  const actList = document.getElementById('recentActivities');
  if (actList) {
    actList.innerHTML = activities.slice(0, 6).map((a) => `
      <li style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;gap:10px;font-size:0.88rem;">
        <span>${a.text}</span>
        <span class="text-muted" style="white-space:nowrap;font-size:0.78rem;">${a.time || ''}</span>
      </li>
    `).join('');
  }

  // Upcoming Tasks
  const upList = document.getElementById('upcomingTasksList');
  if (upList) {
    const pending = tasks.filter((t) => t.status !== 'done' && !t.done).slice(0, 5);
    upList.innerHTML = pending.length
      ? pending.map((t) => `
        <li style="padding:10px 0;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;font-size:0.88rem;">
          <span>${t.title}</span>
          <span class="badge ${t.priority === 'High' ? 'badge-red' : t.priority === 'Medium' ? 'badge-amber' : 'badge-cyan'}">${t.priority || 'Normal'}</span>
        </li>
      `).join('')
      : `<li class="text-muted text-sm" style="padding:12px 0;">No pending tasks. Add tasks inside the <a href="productivity.html" style="color:var(--accent-cyan-light);">Productivity Workspace</a>.</li>`;
  }

  // Chart.js Interactive Charts
  if (typeof Chart !== 'undefined') {
    const prodCtx = document.getElementById('productivityChart');
    if (prodCtx) {
      new Chart(prodCtx, {
        type: 'line',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            label: 'Productivity Score',
            data: [62, 70, 68, 79, 84, 76, score],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.16)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#06b6d4',
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: { min: 0, max: 100, grid: { color: 'rgba(148,163,184,0.12)' }, ticks: { color: '#94a3b8' } },
            x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
          }
        }
      });
    }

    const catCtx = document.getElementById('expenseDonutChart');
    if (catCtx) {
      const catTotals = {};
      (finance.transactions || []).filter((t) => t.type === 'expense').forEach((t) => {
        catTotals[t.category] = (catTotals[t.category] || 0) + Number(t.amount || 0);
      });
      const labels = Object.keys(catTotals).length ? Object.keys(catTotals) : ['Food', 'Study', 'Bills', 'Travel'];
      const values = Object.keys(catTotals).length ? Object.values(catTotals) : [4500, 3200, 6000, 2500];

      new Chart(catCtx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: values,
            backgroundColor: ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', boxWidth: 12 } } }
        }
      });
    }
  }
});
