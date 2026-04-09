// fonts.js — Font preactivation and readiness detection
'use strict';

window.FONTS_READY = false;

const FONT_FAMILIES = [
  'Amiri', 'Cairo', 'Noto Naskh Arabic', 'EB Garamond', 'Cinzel', 'Roboto', 'Lato'
];

const FONT_WEIGHTS = ['400', '700'];

function preactivateFonts() {
  const el = document.createElement('div');
  el.style.cssText = 'position:absolute;visibility:hidden;font-size:1px;height:1px;overflow:hidden;top:-9999px;left:-9999px;';
  const inner = FONT_FAMILIES.map(f =>
    FONT_WEIGHTS.map(w =>
      `<span style="font-family:'${f}';font-weight:${w}">بسم الله Official Seal خاتم رسمي A</span>`
    ).join('')
  ).join('');
  el.innerHTML = inner;
  document.body.appendChild(el);
}

async function loadFonts() {
  preactivateFonts();

  const checks = [];
  for (const family of FONT_FAMILIES) {
    for (const weight of FONT_WEIGHTS) {
      checks.push(
        document.fonts.load(`${weight} 16px '${family}'`).catch(() => {})
      );
    }
  }

  try {
    await Promise.race([
      Promise.all(checks),
      new Promise(resolve => setTimeout(resolve, 4000)) // 4s max wait
    ]);
    await document.fonts.ready;
  } catch (e) {
    console.warn('[fonts] partial load:', e);
  }

  window.FONTS_READY = true;
  document.dispatchEvent(new Event('fonts-loaded'));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadFonts);
} else {
  loadFonts();
}
