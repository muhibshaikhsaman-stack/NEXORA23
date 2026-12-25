/* =========================================================
   NEXORA — Demo Authentication & Profile Management
   NOTE: Production auth MUST use a secure backend & hashed passwords.
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const { KEYS, load, save, toast, logActivity, apiRequest, hydrateWorkspace } = window.NEXORA;

  // Register Form
  const regForm = document.getElementById('registerForm');
  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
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

      try {
        const res = await apiRequest('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password: pass })
        });
        localStorage.setItem(KEYS.token, res.token);
        save(KEYS.user, res.user);
        hydrateWorkspace(res.workspace);
        toast('Account created & saved to MongoDB!', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 700);
      } catch (apiErr) {
        err.textContent = apiErr.message || 'Could not reach backend server.';
        toast(err.textContent, 'error');
      }
    });
  }

  // Login Form
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const pass = document.getElementById('loginPassword').value;
      const err = document.getElementById('loginError');

      if (!email.includes('@') || pass.length < 6) {
        err.textContent = 'Please enter a valid email and password (6+ characters).';
        return;
      }
      err.textContent = '';

      try {
        const res = await apiRequest('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password: pass })
        });
        localStorage.setItem(KEYS.token, res.token);
        save(KEYS.user, res.user);
        hydrateWorkspace(res.workspace);
        toast('Signed in! Synced with MongoDB.', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
      } catch (apiErr) {
        err.textContent = apiErr.message || 'Invalid credentials or backend offline.';
        toast(err.textContent, 'error');
      }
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
