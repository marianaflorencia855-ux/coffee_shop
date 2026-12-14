const SIZE = 21;
const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Hash FNV-1a de 32 bits.
 *
 * @param {string} text
 * @returns {number}
 */
function hash(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Generador pseudoaleatorio mulberry32.
 *
 * @param {number} seed
 * @returns {() => number} Función que devuelve valores en [0, 1).
 */
function rng(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * ¿La celda (x, y) pertenece a uno de los tres "ojos" de esquina o su margen?
 *
 * @returns {{reserved: boolean, on?: boolean}}
 */
function finderCell(x, y) {
  const corners = [[0, 0], [SIZE - 7, 0], [0, SIZE - 7]];
  for (const [cx, cy] of corners) {
    const dx = x - cx;
    const dy = y - cy;
    if (dx >= -1 && dx <= 7 && dy >= -1 && dy <= 7) {
      if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return { reserved: true, on: false };
      const ring = Math.min(dx, dy, 6 - dx, 6 - dy);
      return { reserved: true, on: ring !== 1 };
    }
  }
  return { reserved: false };
}

/**
 * Dibuja un QR ficticio: decorativo, NO escaneable.
 * El mismo texto genera siempre el mismo patrón.
 *
 * @param {string} text
 * @returns {SVGSVGElement}
 */
export function renderFakeQR(text) {
  const random = rng(hash(text));
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `Código QR de invitación ${text} (ilustrativo)`);

  let d = '';
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) {
      const finder = finderCell(x, y);
      const on = finder.reserved ? finder.on : random() < 0.5;
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }
  }

  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  path.setAttribute('fill', 'currentColor');
  svg.append(path);
  return svg;
}
