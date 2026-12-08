(function () {
  'use strict';

  const page = document.body.dataset.page;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,30}$/;

  function showAlert(el, message, type) {
    if (!el) return;
    el.textContent = message;
    el.className = `alert ${type}`;
    el.hidden = false;
  }

  function clearAlert(el) {
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
  }

  function setButtonLoading(button, isLoading, defaultLabel, loadingLabel) {
    if (!button) return;
    button.disabled = isLoading;
    const labelEl = button.querySelector('.btn-text');
    if (labelEl) {
      labelEl.textContent = isLoading ? loadingLabel : defaultLabel;
    } else {
      button.textContent = isLoading ? loadingLabel : defaultLabel;
    }
  }

  // Show / Hide Password Toggles
  document.querySelectorAll('.toggle-pw-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? 'Hide' : 'Show';
      btn.setAttribute('aria-pressed', String(isHidden));
    });
  });

  /* REGISTRATION PAGE */
  if (page === 'register') {
    const form = document.getElementById('register-form');
    const alertEl = document.getElementById('form-alert');
    const submitBtn = document.getElementById('register-submit');
    const pwInput = document.getElementById('password');
    const ruleLength = document.getElementById('rule-length');
    const ruleDigit = document.getElementById('rule-digit');

    if (pwInput) {
      pwInput.addEventListener('input', () => {
        const val = pwInput.value;
        ruleLength.classList.toggle('valid', val.length >= 8);
        ruleDigit.classList.toggle('valid', /\d/.test(val));
      });
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertEl);

      const fullName = form.fullName.value.trim();
      const identifier = form.identifier.value.trim();
      const password = form.password.value;
      const confirmPassword = form.confirmPassword.value;

      if (!fullName || !identifier || !password || !confirmPassword) {
        return showAlert(alertEl, 'Please fill in all fields before submitting.', 'error');
      }
      if (!EMAIL_REGEX.test(identifier) && !USERNAME_REGEX.test(identifier)) {
        return showAlert(
          alertEl,
          'Enter a valid email address or username (3–30 alphanumeric/._- characters).',
          'error'
        );
      }
      if (password.length < 8) {
        return showAlert(alertEl, 'Password must be at least 8 characters long.', 'error');
      }
      if (!/\d/.test(password)) {
        return showAlert(alertEl, 'Password must include at least 1 numeric digit.', 'error');
      }
      if (password !== confirmPassword) {
        return showAlert(alertEl, 'Password and Confirm Password do not match.', 'error');
      }

      setButtonLoading(submitBtn, true, 'Create Account', 'Creating account...');

      try {
        const res = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName, identifier, password, confirmPassword }),
        });
        const data = await res.json();

        if (!res.ok) {
          showAlert(alertEl, data.message || 'Registration failed.', 'error');
          setButtonLoading(submitBtn, false, 'Create Account', 'Creating account...');
          return;
        }

        showAlert(alertEl, data.message || 'Account created! Redirecting...', 'success');
        setTimeout(() => {
          window.location.href = data.redirect || '/login?registered=1';
        }, 900);
      } catch {
        showAlert(alertEl, 'Network error. Please ensure the server is running.', 'error');
        setButtonLoading(submitBtn, false, 'Create Account', 'Creating account...');
      }
    });
  }

  /* LOGIN PAGE */
  if (page === 'login') {
    const form = document.getElementById('login-form');
    const alertEl = document.getElementById('form-alert');
    const submitBtn = document.getElementById('login-submit');
    const params = new URLSearchParams(window.location.search);

    if (params.get('registered') === '1') {
      showAlert(alertEl, 'Account created successfully! Sign in with your credentials.', 'success');
    } else if (params.get('loggedOut') === '1') {
      showAlert(alertEl, 'You have been securely logged out.', 'success');
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearAlert(alertEl);

      const identifier = form.identifier.value.trim();
      const password = form.password.value;

      if (!identifier || !password) {
        return showAlert(alertEl, 'Please enter both your username/email and password.', 'error');
      }

      setButtonLoading(submitBtn, true, 'Login', 'Verifying...');

      try {
        const res = await fetch('/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password }),
        });
        const data = await res.json();

        if (!res.ok) {
          showAlert(alertEl, data.message || 'Invalid credentials. Please try again.', 'error');
          setButtonLoading(submitBtn, false, 'Login', 'Verifying...');
          return;
        }

        window.location.href = data.redirect || '/dashboard';
      } catch {
        showAlert(alertEl, 'Network error. Please try again.', 'error');
        setButtonLoading(submitBtn, false, 'Login', 'Verifying...');
      }
    });
  }

  /* PROTECTED DASHBOARD PAGE */
  if (page === 'dashboard') {
    const greetingEl = document.getElementById('dash-greeting');
    const nameEl = document.getElementById('profile-name');
    const idEl = document.getElementById('profile-identifier');
    const loginAtEl = document.getElementById('profile-login-at');
    const createdAtEl = document.getElementById('profile-created-at');
    const hashEl = document.getElementById('sec-hash');
    const sessionEl = document.getElementById('sec-session');
    const sidEl = document.getElementById('sec-sid');
    const storageEl = document.getElementById('sec-storage');
    const logoutBtn = document.getElementById('logout-btn');

    function formatTime(iso) {
      if (!iso) return '—';
      const d = new Date(iso);
      return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
    }

    (async function loadProfile() {
      try {
        const res = await fetch('/api/me', { headers: { Accept: 'application/json' } });
        if (res.status === 401) {
          window.location.replace('/login');
          return;
        }
        const data = await res.json();
        if (!data.success || !data.user) {
          window.location.replace('/login');
          return;
        }

        greetingEl.textContent = `Welcome, ${data.user.fullName}`;
        nameEl.textContent = data.user.fullName;
        idEl.textContent = data.user.identifier;
        loginAtEl.textContent = formatTime(data.user.loginAt);
        createdAtEl.textContent = formatTime(data.user.createdAt);

        if (data.security) {
          hashEl.textContent = data.security.hashAlgorithm;
          sessionEl.textContent = data.security.sessionMode;
          sidEl.textContent = data.security.sessionIdPreview;
          storageEl.textContent = data.security.storageEngine;
        }
      } catch {
        window.location.replace('/login');
      }
    })();

    if (logoutBtn) {
      logoutBtn.addEventListener('click', async () => {
        logoutBtn.disabled = true;
        logoutBtn.textContent = 'Logging out...';
        try {
          const res = await fetch('/logout', {
            method: 'POST',
            headers: { Accept: 'application/json' },
          });
          const data = await res.json();
          window.location.href = data.redirect || '/login?loggedOut=1';
        } catch {
          window.location.href = '/logout';
        }
      });
    }
  }
})();
