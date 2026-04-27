/* =============================================
   auth.js – Login & Registration Logic
   ============================================= */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const toast = (msg, type = 'info') => {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast ' + type + ' show';
    clearTimeout(t._tid);
    t._tid = setTimeout(() => t.classList.remove('show'), 3500);
  };

  // ── Check if already logged in ──
  fetch('/api/auth/me', { credentials: 'include' })
    .then(r => { if (r.ok) window.location.href = '/chat.html'; });

  // ── Tab switching ──
  $('#tabLogin').addEventListener('click', () => {
    $('#tabLogin').classList.add('active');
    $('#tabRegister').classList.remove('active');
    $('#loginForm').classList.add('active');
    $('#registerForm').classList.remove('active');
  });
  $('#tabRegister').addEventListener('click', () => {
    $('#tabRegister').classList.add('active');
    $('#tabLogin').classList.remove('active');
    $('#registerForm').classList.add('active');
    $('#loginForm').classList.remove('active');
  });

  // ── Login ──
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#loginBtn');
    btn.disabled = true;
    btn.textContent = 'Signing in…';

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: $('#loginEmail').value.trim(),
          password: $('#loginPassword').value
        })
      });
      const data = await res.json();

      if (res.ok) {
        toast('Welcome back, ' + data.email + '!', 'success');
        setTimeout(() => window.location.href = '/chat.html', 600);
      } else {
        toast(data.error || 'Login failed', 'error');
      }
    } catch (err) {
      toast('Network error – is the server running?', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });

  // ── Register ──
  $('#registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#regBtn');
    btn.disabled = true;
    btn.textContent = 'Creating…';

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: $('#regEmail').value.trim(),
          password: $('#regPassword').value,
          role: $('#regRole').value
        })
      });
      const data = await res.json();

      if (res.ok) {
        toast('Account created! You can now sign in.', 'success');
        // Switch to login tab
        $('#tabLogin').click();
        $('#loginEmail').value = $('#regEmail').value;
        $('#regEmail').value = '';
        $('#regPassword').value = '';
      } else {
        toast(data.error || 'Registration failed', 'error');
      }
    } catch (err) {
      toast('Network error – is the server running?', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Create Account';
    }
  });
})();
