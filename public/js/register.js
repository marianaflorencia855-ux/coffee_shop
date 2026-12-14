import { api } from './api.js';
import { clearErrors, setBusy, showFieldErrors } from './form.js';
import { validateEmail } from '/js/shared/email.js';
import { validatePassword } from '/js/shared/password.js';
import { validateName } from '/js/shared/name.js';

const form = document.getElementById('register-form');
const alertEl = document.getElementById('form-alert');
const submit = form.querySelector('[type="submit"]');

/**
 * Valida en el cliente con las mismas reglas que el servidor.
 *
 * @returns {Object<string, string>} Errores por campo.
 */
function validate(values) {
  const errors = {};
  const name = validateName(values.name);
  if (!name.valid) errors.name = name.error;
  const email = validateEmail(values.email);
  if (!email.valid) errors.email = email.error;
  const password = validatePassword(values.password);
  if (!password.valid) errors.password = password.error;
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirma tu contraseña';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden';
  }
  return errors;
}

/**
 * Reemplaza el formulario por la confirmación con el puesto asignado.
 *
 * @param {number} position
 */
function showSuccess(position) {
  document.getElementById('register-section').hidden = true;
  const success = document.getElementById('success-section');
  document.getElementById('success-position').textContent = `#${position}`;
  document.getElementById('success-position-text').textContent = `#${position}`;
  success.hidden = false;
  document.getElementById('success-title').focus?.();
  document.title = `¡Estás en la lista! #${position} — Kōhi`;
}

/**
 * Envía el registro; si la validación falla no se hace ninguna petición.
 */
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearErrors(form, alertEl);

  const values = {
    name: form.elements.name.value.trim(),
    email: form.elements.email.value.trim().toLowerCase(),
    password: form.elements.password.value,
    confirmPassword: form.elements.confirmPassword.value,
  };

  if (showFieldErrors(form, validate(values))) return;

  setBusy(submit, true, 'Reservando tu lugar…');
  try {
    const { user } = await api('/api/register', {
      method: 'POST',
      body: { name: values.name, email: values.email, password: values.password },
    });
    showSuccess(user.position);
  } catch (err) {
    if (err.code === 'EMAIL_TAKEN') {
      showFieldErrors(form, { email: err.message });
    } else if (!showFieldErrors(form, err.fields)) {
      alertEl.textContent = err.message;
    }
  } finally {
    setBusy(submit, false);
  }
});
