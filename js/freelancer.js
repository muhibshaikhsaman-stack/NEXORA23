/* =========================================================
   NEXORA — Freelancer Hub
   Projects, Clients, Earnings, Invoice Generator & Proposals
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, save, formatPKR, toast, logActivity } = window.NEXORA;

  let projects = load(KEYS.projects, [
    { id: 1, title: 'E-Commerce Redesign', client: 'TechZone PK', status: 'In Progress', budget: 65000, deadline: '2026-12-30' },
    { id: 2, title: 'Brand Landing Page', client: 'Nova Studio', status: 'Completed', budget: 35000, deadline: '2026-12-18' }
  ]);

  function persist() { save(KEYS.projects, projects); }

  function renderProjects() {
    const tbody = document.getElementById('projectsTableBody');
    const earnEl = document.getElementById('freelanceEarnings');
    const activeEl = document.getElementById('freelanceActive');
    const totalEarn = projects.reduce((s, p) => s + Number(p.budget || 0), 0);
    const activeCount = projects.filter((p) => p.status !== 'Completed').length;
    if (earnEl) earnEl.textContent = formatPKR(totalEarn);
    if (activeEl) activeEl.textContent = activeCount;
    if (!tbody) return;

    tbody.innerHTML = projects
      .map((p, i) => `
        <tr>
          <td><strong>${p.title}</strong></td>
          <td>${p.client}</td>
          <td><span class="badge ${p.status === 'Completed' ? 'badge-green' : p.status === 'In Progress' ? 'badge-purple' : 'badge-amber'}">${p.status}</span></td>
          <td>${formatPKR(p.budget)}</td>
          <td>${p.deadline}</td>
          <td>
            <button class="btn btn-ghost btn-sm" data-proj-toggle="${i}">Toggle Status</button>
            <button class="btn btn-danger btn-sm" data-proj-del="${i}">Delete</button>
          </td>
        </tr>
      `)
      .join('');

    tbody.querySelectorAll('[data-proj-toggle]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = projects[Number(b.dataset.projToggle)];
        p.status = p.status === 'Completed' ? 'In Progress' : 'Completed';
        persist();
        renderProjects();
      });
    });

    tbody.querySelectorAll('[data-proj-del]').forEach((b) => {
      b.addEventListener('click', () => {
        projects.splice(Number(b.dataset.projDel), 1);
        persist();
        renderProjects();
        toast('Project removed');
      });
    });
  }

  document.getElementById('projectForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('prTitle').value.trim();
    const client = document.getElementById('prClient').value.trim();
    const budget = Number(document.getElementById('prBudget').value) || 0;
    const deadline = document.getElementById('prDeadline').value || 'TBD';
    const status = document.getElementById('prStatus').value;
    if (!title || !client) return toast('Enter project title and client name.', 'error');
    projects.unshift({ id: Date.now(), title, client, budget, deadline, status });
    persist();
    renderProjects();
    e.target.reset();
    logActivity(`Added freelance project: ${title}`);
    toast('Project added to Freelancer Hub!', 'success');
  });

  // Invoice Generator
  document.getElementById('invoiceForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const client = document.getElementById('invClient').value.trim();
    const desc = document.getElementById('invDesc').value.trim();
    const amt = Number(document.getElementById('invAmount').value) || 0;
    const out = document.getElementById('invoicePreview');
    if (!client || !desc) return toast('Fill out invoice client and description.', 'error');
    const invNo = 'NX-INV-' + Math.floor(1000 + Math.random() * 9000);
    out.innerHTML = `
      <div style="background:#fff;color:#0f172a;padding:20px;border-radius:10px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:12px;">
          <strong>INVOICE ${invNo}</strong>
          <span>${new Date().toLocaleDateString()}</span>
        </div>
        <p style="margin-bottom:6px;"><strong>Billed To:</strong> ${client}</p>
        <p style="margin-bottom:12px;"><strong>Service:</strong> ${desc}</p>
        <div style="border-top:2px solid #e2e8f0;padding-top:10px;display:flex;justify-content:space-between;font-size:1.1rem;">
          <strong>Total Due</strong><strong>${formatPKR(amt)}</strong>
        </div>
      </div>
    `;
    toast('Invoice generated!', 'success');
  });

  renderProjects();
});
