import { api } from './api.js';
import { renderFakeQR } from './qr.js';

/**
 * Atajo de document.getElementById.
 */
const $ = (id) => document.getElementById(id);

/**
 * Formatea la fecha de alta. SQLite la guarda en UTC como "YYYY-MM-DD HH:MM:SS".
 *
 * @param {string} createdAt
 * @returns {string} Fecha legible, o "" si no es válida.
 */
function formatJoinedAt(createdAt) {
  const date = new Date(`${String(createdAt).replace(' ', 'T')}Z`);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
}

/**
 * Muestra el panel. La barra refleja cuánto de la cola hay detrás: el #1 la tiene llena.
 *
 * @param {{id: number, name: string, position: number, total: number, createdAt: string}} user
 */
function render({ id, name, position, total, createdAt }) {
  $('user-name').textContent = name;
  $('user-position').textContent = `#${position}`;
  $('total').textContent = total;

  const percent = total > 0 ? Math.round(((total - position + 1) / total) * 100) : 0;
  const ahead = position - 1;
  $('progress').setAttribute('aria-valuenow', String(percent));
  $('progress').setAttribute('aria-valuetext', `Puesto ${position} de ${total}`);
  $('progress-caption').textContent =
    ahead === 0
      ? 'Encabezas la lista. Serás de los primeros en probar nuestro café.'
      : `${ahead} ${ahead === 1 ? 'persona está' : 'personas están'} antes que tú.`;

  const code = `QR-${String(id).padStart(4, '0')}`;
  $('qr').replaceChildren(renderFakeQR(code));
  $('qr-code').textContent = code;

  const joined = formatJoinedAt(createdAt);
  $('joined-at').textContent = joined ? `Te uniste a la lista el ${joined}.` : '';

  document.title = `${name}, eres el #${position} — Kōhi`;
  $('loading').hidden = true;
  $('dashboard').hidden = false;

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      $('progress-bar').style.width = `${percent}%`;
    });
  });
}

/**
 * Carga el usuario actual; sin sesión redirige al login.
 */
async function load() {
  try {
    render(await api('/api/me'));
  } catch (err) {
    if (err.status === 401) {
      location.replace('/login.html');
      return;
    }
    $('loading').hidden = true;
    $('dashboard-alert').textContent = err.message;
  }
}

/**
 * Cierra la sesión y vuelve al inicio.
 */
$('logout').addEventListener('click', async () => {
  try {
    await api('/api/logout', { method: 'POST' });
  } finally {
    location.assign('/');
  }
});

load();
