/* =========================================================
   NEXORA — Productivity Workspace
   To-Do List, Kanban Board, Notes Manager & Filters
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, save, toast, logActivity } = window.NEXORA;

  let tasks = load(KEYS.tasks, [
    { id: 1, title: 'Design landing page wireframe', priority: 'High', status: 'inprogress' },
    { id: 2, title: 'Review monthly PKR budget', priority: 'Medium', status: 'todo' },
    { id: 3, title: 'Finish CSS responsive polish', priority: 'Low', status: 'done' }
  ]);

  let notes = load(KEYS.notes, [
    { id: 1, title: 'Weekly Focus', body: 'Ship the portfolio update and finish two Pomodoro study blocks daily.', fav: true }
  ]);

  function persistTasks() { save(KEYS.tasks, tasks); }
  function persistNotes() { save(KEYS.notes, notes); }

  function renderKanban() {
    const query = (document.getElementById('taskSearch')?.value || '').toLowerCase();
    const prio = document.getElementById('taskFilterPriority')?.value || 'All';

    const filtered = tasks.filter((t) => {
      const matchQ = t.title.toLowerCase().includes(query);
      const matchP = prio === 'All' || t.priority === prio;
      return matchQ && matchP;
    });

    ['todo', 'inprogress', 'done'].forEach((col) => {
      const el = document.getElementById(`kanban-${col}`);
      if (!el) return;
      el.innerHTML = filtered
        .filter((t) => t.status === col)
        .map((t) => `
          <div class="kanban-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
              <strong style="font-size:0.9rem;">${t.title}</strong>
              <span class="badge ${t.priority === 'High' ? 'badge-red' : t.priority === 'Medium' ? 'badge-amber' : 'badge-cyan'}">${t.priority}</span>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${col !== 'done' ? `<button class="btn btn-secondary btn-sm" data-move="${t.id}" data-to="${col === 'todo' ? 'inprogress' : 'done'}">Move →</button>` : ''}
              <button class="btn btn-danger btn-sm" data-del-task="${t.id}">Delete</button>
            </div>
          </div>
        `)
        .join('') || `<p class="text-muted text-sm" style="margin-top:10px;">Empty column</p>`;
    });

    document.querySelectorAll('[data-move]').forEach((b) => {
      b.addEventListener('click', () => {
        const t = tasks.find((x) => x.id === Number(b.dataset.move));
        if (t) {
          t.status = b.dataset.to;
          persistTasks();
          renderKanban();
        }
      });
    });

    document.querySelectorAll('[data-del-task]').forEach((b) => {
      b.addEventListener('click', () => {
        tasks = tasks.filter((x) => x.id !== Number(b.dataset.delTask));
        persistTasks();
        renderKanban();
        toast('Task deleted');
      });
    });
  }

  document.getElementById('taskForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('taskTitle').value.trim();
    const priority = document.getElementById('taskPriority').value;
    if (!title) return;
    tasks.unshift({ id: Date.now(), title, priority, status: 'todo' });
    persistTasks();
    renderKanban();
    e.target.reset();
    logActivity(`Added task: ${title}`);
    toast('Task added to workspace!', 'success');
  });

  document.getElementById('taskSearch')?.addEventListener('input', renderKanban);
  document.getElementById('taskFilterPriority')?.addEventListener('change', renderKanban);

  // Notes Manager
  function renderNotes() {
    const grid = document.getElementById('notesGrid');
    if (!grid) return;
    grid.innerHTML = notes
      .map((n) => `
        <div class="glass-card" style="padding:18px;">
          <div class="flex-between mb-1">
            <h4>${n.title}</h4>
            <button data-fav-note="${n.id}" style="font-size:1.1rem;" title="Favorite">${n.fav ? '⭐' : '☆'}</button>
          </div>
          <p class="text-muted text-sm mb-2">${n.body}</p>
          <button class="btn btn-danger btn-sm" data-del-note="${n.id}">Delete</button>
        </div>
      `)
      .join('');

    grid.querySelectorAll('[data-fav-note]').forEach((b) => {
      b.addEventListener('click', () => {
        const n = notes.find((x) => x.id === Number(b.dataset.favNote));
        if (n) { n.fav = !n.fav; persistNotes(); renderNotes(); }
      });
    });
    grid.querySelectorAll('[data-del-note]').forEach((b) => {
      b.addEventListener('click', () => {
        notes = notes.filter((x) => x.id !== Number(b.dataset.delNote));
        persistNotes();
        renderNotes();
      });
    });
  }

  document.getElementById('noteForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('noteTitle').value.trim();
    const body = document.getElementById('noteBody').value.trim();
    if (!title || !body) return;
    notes.unshift({ id: Date.now(), title, body, fav: false });
    persistNotes();
    renderNotes();
    e.target.reset();
    toast('Note saved!', 'success');
  });

  renderKanban();
  renderNotes();
});
