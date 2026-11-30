/* =====================================================================
 * lube-drawing.js  —  SVG DRAWINGS  (Lubricants Reference)
 * ---------------------------------------------------------------------
 * Grease-nipple outlines (DIN 71412 Forms A, B, C) and a simple
 * button-head / flush type. Proportions are illustrative, not a
 * manufacturing drawing. Captions belong in the HTML, not the SVG.
 * Global LubeDrawing.
 * ===================================================================== */
const LubeDrawing = (() => {

  function svg(w, h, inner, title) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h +
      '" width="100%" height="100%" role="img" aria-label="' + (title || 'Grease nipple') + '">' +
      '<title>' + (title || '') + '</title>' + inner + '</svg>';
  }

  const ink = '#1d2733', line = '#5d6b7a', steel = '#c5cdd6', face = '#e8ecf0', gold = '#c98a00';

  function hydraulic(form, label) {
    const title = 'DIN 71412 Form ' + form + ' hydraulic grease nipple' + (label ? ' (' + label + ')' : '');
    let rot = 0;
    if (form === 'B') rot = -45;
    if (form === 'C') rot = -90;
    const head = `
      <g>
        <rect x="-9" y="28" width="18" height="22" rx="0.5" fill="${steel}" stroke="${ink}" stroke-width="1.2"/>
        <path d="M-9 32 H9 M-9 36 H9 M-9 40 H9 M-9 44 H9 M-9 48 H9" stroke="${line}" stroke-width="0.7"/>
        <path d="M-14 12 L-8 8 H8 L14 12 V28 H-14 Z" fill="${steel}" stroke="${ink}" stroke-width="1.2"/>
        <path d="M-8 8 V28 M8 8 V28" stroke="${ink}" stroke-width="0.8" opacity=".45"/>
        <rect x="-4" y="-2" width="8" height="14" fill="${steel}" stroke="${ink}" stroke-width="1.1"/>
        <path d="M-7 -2 L0 -16 L7 -2 Z" fill="${face}" stroke="${ink}" stroke-width="1.2"/>
        <circle cx="0" cy="-9" r="2.2" fill="${gold}" stroke="${ink}" stroke-width="0.8"/>
      </g>`;
    // Keep the rotated head inside a 160×110 box.
    const origin = form === 'C' ? 'translate(88 70) rotate(-90)'
      : form === 'B' ? 'translate(84 64) rotate(-45)'
      : 'translate(80 52)';
    return svg(160, 110, `<g transform="${origin}">${head}</g>`, title);
  }

  function button(label) {
    const title = 'Button-head grease nipple (DIN 3404)' + (label ? ' — ' + label : '');
    const inner = `
      <g transform="translate(80 52)">
        <rect x="-10" y="26" width="20" height="24" fill="${steel}" stroke="${ink}" stroke-width="1.2"/>
        <path d="M-10 30 H10 M-10 34 H10 M-10 38 H10 M-10 42 H10 M-10 46 H10" stroke="${line}" stroke-width="0.7"/>
        <path d="M-15 12 L-9 8 H9 L15 12 V26 H-15 Z" fill="${steel}" stroke="${ink}" stroke-width="1.2"/>
        <rect x="-5" y="0" width="10" height="12" fill="${steel}" stroke="${ink}" stroke-width="1.1"/>
        <ellipse cx="0" cy="-6" rx="16" ry="8" fill="${face}" stroke="${ink}" stroke-width="1.2"/>
        <circle cx="0" cy="-6" r="2" fill="${gold}" stroke="${ink}" stroke-width="0.8"/>
      </g>`;
    return svg(160, 110, inner, title);
  }

  function flush(label) {
    const title = 'Flush / recessed grease nipple';
    const inner = `
      <g transform="translate(80 40)">
        <rect x="-50" y="8" width="100" height="10" fill="#9aa6b2" stroke="${ink}" stroke-width="1"/>
        <rect x="-8" y="8" width="16" height="28" fill="${steel}" stroke="${ink}" stroke-width="1.2"/>
        <path d="M-8 18 H8 M-8 22 H8 M-8 26 H8 M-8 30 H8" stroke="${line}" stroke-width="0.7"/>
        <path d="M-7 0 H7 L4 8 H-4 Z" fill="${face}" stroke="${ink}" stroke-width="1.1"/>
        <circle cx="0" cy="3" r="1.6" fill="${gold}" stroke="${ink}" stroke-width="0.7"/>
      </g>`;
    return svg(160, 90, inner, title);
  }

  function forType(typeId, label) {
    if (typeId === 'hyd-a') return hydraulic('A', label);
    if (typeId === 'hyd-b') return hydraulic('B', label);
    if (typeId === 'hyd-c') return hydraulic('C', label);
    if (typeId === 'button') return button(label);
    if (typeId === 'flush') return flush(label);
    if (typeId === 'drive-in') return hydraulic('A', label);
    return hydraulic('A', label);
  }

  return { hydraulic, button, flush, forType };
})();

if (typeof module !== 'undefined') module.exports = { LubeDrawing };
