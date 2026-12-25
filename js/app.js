/* =========================================================
   NEXORA — Core App Shell Utilities
   Theme, Storage, Toasts, Sidebar, Tabs, FAQ, PKR Formatting
   ========================================================= */

window.NEXORA = (() => {
  'use strict';

  const API_BASE = window.NEXORA_API_BASE || 'https://nexor-backend-pi.vercel.app/api';

  const KEYS = {
    theme: 'nexora_theme',
    token: 'nexora_token',
    user: 'nexora_user',
    users: 'nexora_users',
    tasks: 'nexora_tasks',
    notes: 'nexora_notes',
    study: 'nexora_study',
    projects: 'nexora_projects',
    clients: 'nexora_clients',
    finance: 'nexora_finance',
    goals: 'nexora_goals',
    resume: 'nexora_resume',
    activities: 'nexora_activities'
  };

  const SECTION_MAP = {
    [KEYS.tasks]: 'tasks',
    [KEYS.notes]: 'notes',
    [KEYS.study]: 'study',
    [KEYS.projects]: 'projects',
    [KEYS.finance]: 'finance',
    [KEYS.resume]: 'resume',
    [KEYS.activities]: 'activities'
  };

  function getToken() {
    try { return localStorage.getItem(KEYS.token) || ''; } catch { return ''; }
  }

  function syncSectionToCloud(key, data) {
    const section = SECTION_MAP[key];
    const token = getToken();
    if (!section || !token) return;
    fetch(`${API_BASE}/workspace/${section}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ data })
    }).catch(() => { /* offline fallback: stays in localStorage */ });
  }

  function hydrateWorkspace(workspace) {
    if (!workspace) return;
    Object.entries(SECTION_MAP).forEach(([storageKey, section]) => {
      if (workspace[section] !== undefined) {
        try { localStorage.setItem(storageKey, JSON.stringify(workspace[section])); } catch {}
      }
    });
  }

  async function apiRequest(path, options = {}) {
    const token = getToken();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || 'Request failed');
    return body;
  }

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      /* ignore quota errors */
    }
    syncSectionToCloud(key, data);
  }

  function formatPKR(val) {
    const num = Number(val) || 0;
    return 'Rs. ' + Math.round(num).toLocaleString('en-PK');
  }

  function logActivity(text) {
    const list = load(KEYS.activities, []);
    list.unshift({ text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) });
    save(KEYS.activities, list.slice(0, 12));
  }

  function toast(message, type = 'info') {
    let wrap = document.getElementById('toastContainer');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'toastContainer';
      wrap.className = 'toast-container';
      document.body.appendChild(wrap);
    }
    const color = type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#8b5cf6';
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span style="color:${color};font-size:1.1rem;">●</span><span>${message}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(24px)';
      el.style.transition = '0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    save(KEYS.theme, theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.textContent = theme === 'light' ? '🌙' : '☀️';
      btn.title = theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode';
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function initSharedUI() {
    applyTheme(load(KEYS.theme, 'dark'));

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });

    // Public mobile nav
    const menuBtn = document.getElementById('mobileMenuBtn');
    const mobileNav = document.getElementById('mobileNav');
    if (menuBtn && mobileNav) {
      menuBtn.addEventListener('click', () => mobileNav.classList.toggle('open'));
    }

    // Dashboard collapsible sidebar
    const sbToggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');
    const sbBackdrop = document.getElementById('sidebarBackdrop');
    if (sbToggle && sidebar) {
      const closeSb = () => {
        sidebar.classList.remove('open');
        sbBackdrop?.classList.remove('open');
      };
      sbToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        sbBackdrop?.classList.toggle('open');
      });
      sbBackdrop?.addEventListener('click', closeSb);
    }

    // Tabs
    document.querySelectorAll('[data-tab-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.tabTarget;
        const scope = btn.closest('[data-tab-scope]') || document;
        scope.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        scope.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = document.getElementById(targetId);
        if (panel) panel.classList.add('active');
      });
    });

    // FAQ
    document.querySelectorAll('.faq-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item').forEach((el) => el.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      });
    });

    // Populate user pill across workspace pages
    const user = load(KEYS.user, { name: 'Demo User', email: 'demo@nexora.app', role: 'Pro Member' });
    document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = user.name));
    document.querySelectorAll('[data-user-initial]').forEach((el) => (el.textContent = (user.name || 'U').charAt(0).toUpperCase()));
    document.querySelectorAll('[data-user-role]').forEach((el) => (el.textContent = user.role || 'Member'));

    // Logout buttons
    document.querySelectorAll('[data-logout]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem(KEYS.user);
        localStorage.removeItem(KEYS.token);
        toast('Signed out of NEXORA');
        setTimeout(() => { window.location.href = 'login.html'; }, 500);
      });
    });

    // Modal closers
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.closest('.modal-backdrop')?.classList.remove('open');
      });
    });

    // Page loader fade out
    const loader = document.getElementById('pageLoader');
    if (loader) setTimeout(() => loader.classList.add('hidden'), 220);
  }

  document.addEventListener('DOMContentLoaded', initSharedUI);

  return { KEYS, API_BASE, load, save, formatPKR, logActivity, toast, toggleTheme, apiRequest, hydrateWorkspace, getToken };
})();
