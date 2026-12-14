import { api } from './api.js';
import { clearErrors, setBusy, showFieldErrors } from './form.js';

const form = document.getElementById('login-form');
const alertEl = document.getElementById('form-alert');
const submit = form.querySelector('[type="submit"]');

api('/api/me')
  .then(() => location.replace('/dashboard.html'))
  .catch(() => {});

/**
 * Valida los campos e inicia sesión.
 */
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors(form, alertEl);

  const email = form.elements.email.value.trim().toLowerCase();
  const password = form.elements.password.value;

  const errors = {};
  if (!email) errors.email = 'Ingresa tu email';
  if (!password) errors.password = 'Ingresa tu contraseña';
  if (showFieldErrors(form, errors)) return;

  setBusy(submit, true, 'Entrando…');
  try {
    await api('/api/login', { method: 'POST', body: { email, password } });
    location.assign('/dashboard.html');
  } catch (err) {
    alertEl.textContent = err.message;
    if (err.status === 401) form.elements.password.select();
    setBusy(submit, false);
  }
});
