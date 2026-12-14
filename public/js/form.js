/**
 * Muestra o limpia el error de un campo.
 *
 * @param {HTMLFormElement} form
 * @param {string} name
 * @param {string|null} message
 */
export function setFieldError(form, name, message) {
  const input = form.elements[name];
  const error = document.getElementById(`${name}-error`);
  if (!input || !error) return;
  error.textContent = message ?? '';
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

/**
 * Limpia todos los errores del formulario.
 *
 * @param {HTMLFormElement} form
 * @param {HTMLElement} [alertEl]
 */
export function clearErrors(form, alertEl) {
  for (const el of form.elements) {
    if (el.name) setFieldError(form, el.name, null);
  }
  if (alertEl) alertEl.textContent = '';
}

/**
 * Pinta los errores por campo y enfoca el primero.
 *
 * @param {HTMLFormElement} form
 * @param {Object<string, string>} [errors]
 * @returns {boolean} true si hubo algún error.
 */
export function showFieldErrors(form, errors) {
  const names = Object.keys(errors ?? {}).filter((name) => errors[name]);
  for (const name of names) setFieldError(form, name, errors[name]);
  if (names.length) form.elements[names[0]]?.focus();
  return names.length > 0;
}

/**
 * Deshabilita el botón mientras hay una petición en curso y luego lo restaura.
 *
 * @param {HTMLButtonElement} button
 * @param {boolean} busy
 * @param {string} [busyLabel]
 */
export function setBusy(button, busy, busyLabel) {
  if (busy) {
    button.dataset.label = button.textContent;
    button.textContent = busyLabel;
    button.disabled = true;
  } else {
    button.textContent = button.dataset.label ?? button.textContent;
    button.disabled = false;
  }
}
