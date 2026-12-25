/* =========================================================
   NEXORA — Demo Authentication & Profile Management
   NOTE: Production auth MUST use a secure backend & hashed passwords.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, save, toast, logActivity } = window.NEXORA;

  // Register Form
  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim().toLowerCase();
      const pass = document.getElementById('regPassword').value;
      const err = document.getElementById('regError');

      if (!name || !email.includes('@') || pass.length < 6) {
        err.textContent = 'Enter your name, a valid email, and a password (6+ chars).';
        return;
      }
      err.textContent = '';

      // Demo only: store user profile without plain-text password
      const users = load(KEYS.users, []);
      if (!users.some((u) => u.email === email)) {
        users.push({ name, email, role: 'Free Member', joined: new Date().toLocaleDateString() });
        save(KEYS.users, users);
      }
      save(KEYS.user, { name, email, role: 'Free Member', bio: 'NEXORA Workspace Member' });
      logActivity(`Created demo account for ${name}`);
      toast('Account created! Redirecting to dashboard...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 700);
    });
  }

  // Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const pass = document.getElementById('loginPassword').value;
      const err = document.getElementById('loginError');

      if (!email.includes('@') || pass.length < 6) {
        err.textContent = 'Please enter a valid email and password (6+ characters).';
        return;
      }
      err.textContent = '';

      const users = load(KEYS.users, []);
      const found = users.find((u) => u.email === email);
      const name = found ? found.name : email.split('@')[0].replace(/[._-]/g, ' ');
      save(KEYS.user, {
        name: name.replace(/\b\w/g, (c) => c.toUpperCase()),
        email,
        role: found ? found.role : 'Pro Member',
        bio: 'Productive NEXORA user'
      });
      logActivity('Signed in to NEXORA workspace');
      toast('Welcome back! Opening dashboard...', 'success');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
    });
  }

  // Forgot Password
  const forgotBtn = document.getElementById('forgotPassBtn');
  if (forgotBtn) {
    forgotBtn.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('forgotModal')?.classList.add('open');
    });
  }

  const forgotForm = document.getElementById('forgotForm');
  if (forgotForm) {
    forgotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('forgotEmail').value.trim();
      if (!email.includes('@')) {
        toast('Enter a valid email address', 'error');
        return;
      }
      document.getElementById('forgotModal')?.classList.remove('open');
      toast(`Password reset link sent to ${email} (demo)`, 'success');
      forgotForm.reset();
    });
  }

  // Profile Page
  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    const user = load(KEYS.user, { name: 'Demo User', email: 'demo@nexora.app', role: 'Pro Member', bio: 'Building my digital workflow on NEXORA.' });
    document.getElementById('profName').value = user.name || '';
    document.getElementById('profEmail').value = user.email || '';
    document.getElementById('profRole').value = user.role || 'Pro Member';
    document.getElementById('profBio').value = user.bio || '';

    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const updated = {
        name: document.getElementById('profName').value.trim() || 'Demo User',
        email: document.getElementById('profEmail').value.trim(),
        role: document.getElementById('profRole').value,
        bio: document.getElementById('profBio').value.trim()
      };
      save(KEYS.user, updated);
      document.querySelectorAll('[data-user-name]').forEach((el) => (el.textContent = updated.name));
      document.querySelectorAll('[data-user-initial]').forEach((el) => (el.textContent = updated.name.charAt(0).toUpperCase()));
      logActivity('Updated profile settings');
      toast('Profile updated successfully!', 'success');
    });
  }
});
