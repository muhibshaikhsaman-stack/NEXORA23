/* =========================================================
   NEXORA — Admin Dashboard Demo (Role-Based UI Simulation)
   NOTE: Real admin authorization MUST be enforced by a backend.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, toast } = window.NEXORA;

  const users = load(KEYS.users, [
    { name: 'Ayesha Ahmed', email: 'ayesha@nexora.app', role: 'Pro Member', joined: '2026-11-12' },
    { name: 'Ali Raza', email: 'ali@nexora.app', role: 'Free Member', joined: '2026-12-01' },
    { name: 'Sana Fatima', email: 'sana@nexora.app', role: 'Pro Member', joined: '2026-12-15' }
  ]);

  const tools = [
    { name: 'AI Writing Assistant', status: 'Active' },
    { name: 'Smart Study Room', status: 'Active' },
    { name: 'Money Manager (PKR)', status: 'Active' },
    { name: 'CV & Resume Builder', status: 'Active' }
  ];

  const usersBody = document.getElementById('adminUsersBody');
  if (usersBody) {
    usersBody.innerHTML = users
      .map((u) => `
        <tr>
          <td><strong>${u.name}</strong></td>
          <td>${u.email}</td>
          <td><span class="badge ${u.role.includes('Pro') ? 'badge-purple' : 'badge-cyan'}">${u.role}</span></td>
          <td>${u.joined || '2026'}</td>
        </tr>
      `)
      .join('');
  }

  const toolsBody = document.getElementById('adminToolsBody');
  function renderTools() {
    if (!toolsBody) return;
    toolsBody.innerHTML = tools
      .map((t, i) => `
        <tr>
          <td><strong>${t.name}</strong></td>
          <td><span class="badge ${t.status === 'Active' ? 'badge-green' : 'badge-amber'}">${t.status}</span></td>
          <td><button class="btn btn-secondary btn-sm" data-toggle-tool="${i}">Toggle Status</button></td>
        </tr>
      `)
      .join('');
    toolsBody.querySelectorAll('[data-toggle-tool]').forEach((b) => {
      b.addEventListener('click', () => {
        const t = tools[Number(b.dataset.toggleTool)];
        t.status = t.status === 'Active' ? 'Maintenance' : 'Active';
        renderTools();
        toast(`${t.name} set to ${t.status}`);
      });
    });
  }
  renderTools();
});
