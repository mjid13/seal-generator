// app.js — Seal Generator main application
'use strict';

// ============================================================
// DEFAULT CONFIGURATION
// ============================================================
const DEFAULT_CONFIG = {
  shape: 'circle',
  size: 480,
  padding: 8,
  rotation: 0,
  outerRing: { visible: true,  color: '#c8a84b', thickness: 5,  style: 'solid' },
  middleRing: { visible: true,  color: '#c8a84b', thickness: 2,  style: 'solid' },
  innerRing:  { visible: true,  color: '#c8a84b', thickness: 2,  style: 'solid' },
  outerGap: 30,   // space between outer ring and middle ring (arc text lane A)
  innerGap: 20,   // space between middle ring and inner ring (arc text lane B)
  topText: {
    text: 'Ramz Technology',
    font: 'EB Garamond',
    size: 15,
    color: '#c8a84b',
    weight: '700',
    radiusOffset: 0,
    letterSpacing: 2,
    direction: 'ltr',
    lane: 'outer',
    separatorSymbol: '★',
    separatorCount: 1
  },
  bottomText: {
    text: 'رمز للتقنية',
    font: 'Amiri',
    size: 16,
    color: '#c8a84b',
    weight: '700',
    radiusOffset: 0,
    letterSpacing: 2,
    direction: 'rtl',
    lane: 'outer',
    separatorSymbol: '★',
    separatorCount: 1
  },
  centerLines: [
    { text: 'Ramz Technology',        font: 'EB Garamond', size: 18, color: '#1a2340', weight: '700' },
    { text: 'رمز للتقنية',             font: 'Amiri',       size: 16, color: '#1a2340', weight: '700' },
    { text: 'Software & AI Solutions', font: 'EB Garamond', size: 11, color: '#1a2340', weight: '400' },
    { text: 'CR: 1010101010',          font: 'Roboto',      size: 10, color: '#7a7a7a', weight: '400' }
  ],
  lineSpacing: 1.6,
  centerYOffset: 0,
  logo: { image: null, size: 70, opacity: 1.0, yOffset: 0 },
  emblem: { type: 'star', color: '#c8a84b', size: 32, yOffset: -18, circle: false },
  background: { transparent: false, color: '#ffffff' },
  stampTint: false,
  stampColor: '#c8a84b',
  centerDivider: false,
  dividerColor: '#c8a84b',
  outerDots: false,
  dotCount: 36,
  dotColor: '#c8a84b',
  watermark: ''
};

// ============================================================
// THEMES
// ============================================================
const THEMES = {
  gold: {
    ringColor: '#c8a84b',
    textColor: '#c8a84b',
    centerColor: '#1a2340',
    bg: '#ffffff',
    emblemColor: '#c8a84b'
  },
  navy: {
    ringColor: '#1a3560',
    textColor: '#1a3560',
    centerColor: '#1a3560',
    bg: '#ffffff',
    emblemColor: '#1a3560'
  },
  red: {
    ringColor: '#8b1a1a',
    textColor: '#8b1a1a',
    centerColor: '#6b0f0f',
    bg: '#ffffff',
    emblemColor: '#8b1a1a'
  },
  black: {
    ringColor: '#1a1a1a',
    textColor: '#1a1a1a',
    centerColor: '#1a1a1a',
    bg: '#ffffff',
    emblemColor: '#1a1a1a'
  },
  green: {
    ringColor: '#1a5c35',
    textColor: '#1a5c35',
    centerColor: '#1a4025',
    bg: '#ffffff',
    emblemColor: '#2a8c55'
  },
  purple: {
    ringColor: '#4a1a80',
    textColor: '#4a1a80',
    centerColor: '#3a1060',
    bg: '#ffffff',
    emblemColor: '#7040b8'
  },
  maroon: {
    ringColor: '#7a1a35',
    textColor: '#7a1a35',
    centerColor: '#5c0f25',
    bg: '#ffffff',
    emblemColor: '#a83050'
  }
};

// ============================================================
// SEAL RENDERER CLASS
// ============================================================
class SealRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.DPR = Math.min(window.devicePixelRatio || 1, 3);
  }

  // -----------------------------------------------------------
  // PUBLIC: render preview (with DPR scaling)
  // -----------------------------------------------------------
  render(config) {
    const size = config.size;
    const ctx = this._setupCanvas(this.canvas, size, this.DPR);
    this._renderToCtx(ctx, config, size);
  }

  // -----------------------------------------------------------
  // PUBLIC: render to offscreen canvas for download
  // -----------------------------------------------------------
  renderOffscreen(config, exportSize) {
    const offscreen = document.createElement('canvas');
    offscreen.width  = exportSize;
    offscreen.height = exportSize;
    const ctx = offscreen.getContext('2d');
    const exportConfig = Object.assign({}, config, { size: exportSize });
    this._renderToCtx(ctx, exportConfig, exportSize);
    return offscreen;
  }

  // -----------------------------------------------------------
  // INTERNAL: canvas setup
  // -----------------------------------------------------------
  _setupCanvas(canvas, logicalSize, dpr) {
    canvas.width  = logicalSize * dpr;
    canvas.height = logicalSize * dpr;
    canvas.style.width  = logicalSize + 'px';
    canvas.style.height = logicalSize + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return ctx;
  }

  // -----------------------------------------------------------
  // INTERNAL: core rendering (used by both preview + export)
  // -----------------------------------------------------------
  _renderToCtx(ctx, config, size) {
    const cx = size / 2;
    const cy = size / 2;

    // ── Scale factor ────────────────────────────────────────────
    // All pixel values (font sizes, thicknesses, gaps, offsets)
    // are authored at BASE_SIZE=480. Multiply every px value by
    // `scale` so the output looks identical at any export resolution.
    const BASE = 480;
    const scale = size / BASE;

    // Build a fully-scaled working copy so nothing is mutated
    const cfg = {
      ...config,
      padding:      config.padding      * scale,
      outerGap:     config.outerGap     * scale,
      innerGap:     config.innerGap     * scale,
      centerYOffset:(config.centerYOffset || 0) * scale,
      outerRing:  { ...config.outerRing,  thickness: config.outerRing.thickness  * scale },
      middleRing: { ...config.middleRing, thickness: config.middleRing.thickness * scale },
      innerRing:  { ...config.innerRing,  thickness: config.innerRing.thickness  * scale },
      topText: {
        ...config.topText,
        size:          config.topText.size          * scale,
        letterSpacing: (config.topText.letterSpacing || 0) * scale,
        radiusOffset:  (config.topText.radiusOffset  || 0) * scale,
      },
      bottomText: {
        ...config.bottomText,
        size:          config.bottomText.size          * scale,
        letterSpacing: (config.bottomText.letterSpacing || 0) * scale,
        radiusOffset:  (config.bottomText.radiusOffset  || 0) * scale,
      },
      centerLines: config.centerLines.map(l => ({ ...l, size: l.size * scale })),
      emblem: {
        ...config.emblem,
        size:    config.emblem.size    * scale,
        yOffset: (config.emblem.yOffset || 0) * scale,
      },
      logo: {
        ...config.logo,
        size:    (config.logo.size    || 70) * scale,
        yOffset: (config.logo.yOffset || 0)  * scale,
        image:   config.logo.image,           // keep original Image ref
      },
    };

    const maxR = (size / 2) - cfg.padding - 2;

    // Clear
    ctx.clearRect(0, 0, size, size);

    // Apply global rotation
    if (cfg.rotation && cfg.rotation !== 0) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((cfg.rotation * Math.PI) / 180);
      ctx.translate(-cx, -cy);
    }

    // 1. Background
    this._renderBackground(ctx, cfg, size);

    // 2. Compute ring radii
    const outerR  = maxR;
    const middleR = maxR - cfg.outerGap;
    const innerR  = middleR - cfg.innerGap;

    // Lane radius helper — midpoint between ring edges for the text track
    const laneRadius = (lane) => {
      const outerEdge = outerR  - cfg.outerRing.thickness  / 2;
      const midOuter  = middleR + cfg.middleRing.thickness / 2;
      const midInner  = middleR - cfg.middleRing.thickness / 2;
      const innerEdge = innerR  + cfg.innerRing.thickness  / 2;
      return lane === 'inner'
        ? (midInner + innerEdge) / 2
        : (outerEdge + midOuter) / 2;
    };

    // 3. Outer decorative dots ring
    if (cfg.outerDots) {
      this._renderDotRing(ctx, cx, cy, outerR - cfg.outerRing.thickness - 3 * scale, cfg);
    }

    // 4. Rings
    this._renderRing(ctx, cx, cy, outerR,  cfg.outerRing);
    this._renderRing(ctx, cx, cy, middleR, cfg.middleRing);
    this._renderRing(ctx, cx, cy, innerR,  cfg.innerRing);

    // 5. Arc text — clamp font size to lane height
    const outerLaneH = cfg.outerGap - cfg.outerRing.thickness - cfg.middleRing.thickness - 4 * scale;
    const innerLaneH = cfg.innerGap - cfg.middleRing.thickness - cfg.innerRing.thickness - 4 * scale;
    const topLaneH   = cfg.topText.lane    === 'inner' ? innerLaneH : outerLaneH;
    const botLaneH   = cfg.bottomText.lane === 'inner' ? innerLaneH : outerLaneH;

    const topTextCfg = { ...cfg.topText,    size: Math.min(cfg.topText.size,    Math.max(4 * scale, topLaneH * 0.82)) };
    const botTextCfg = { ...cfg.bottomText, size: Math.min(cfg.bottomText.size, Math.max(4 * scale, botLaneH * 0.82)) };

    this._renderArcTextFull(ctx, topTextCfg, cx, cy, laneRadius(cfg.topText.lane),    'top');
    this._renderArcTextFull(ctx, botTextCfg, cx, cy, laneRadius(cfg.bottomText.lane), 'bottom');

    // 6. Center area
    const centerAvailR = innerR - cfg.innerRing.thickness - 6 * scale;

    // Center divider
    if (cfg.centerDivider) {
      this._renderCenterDivider(ctx, cx, cy, centerAvailR, cfg.dividerColor);
    }

    // 7. Logo / emblem
    if (cfg.logo.image) {
      this._renderLogo(ctx, cfg.logo, cx, cy);
    } else if (cfg.emblem.type && cfg.emblem.type !== 'none') {
      const fn = window.Emblems[cfg.emblem.type];
      if (fn) {
        const ey = cy + cfg.emblem.yOffset;
        if (cfg.emblem.circle) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, ey, cfg.emblem.size * 1.3, 0, Math.PI * 2);
          ctx.strokeStyle = cfg.emblem.color;
          ctx.lineWidth = 1.5 * scale;
          ctx.stroke();
          ctx.restore();
        }
        fn(ctx, cx, ey, cfg.emblem.size, cfg.emblem.color);
      }
    }

    // 8. Center text lines
    this._renderCenterLines(ctx, cfg.centerLines, cx, cy, centerAvailR, cfg);

    // 9. Stamp tint overlay
    if (cfg.stampTint && cfg.stampColor) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = cfg.stampColor;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 10. Watermark
    if (cfg.watermark) {
      this._renderWatermark(ctx, cfg.watermark, cx, cy, innerR, size);
    }

    // Pop rotation
    if (cfg.rotation && cfg.rotation !== 0) {
      ctx.restore();
    }
  }

  // -----------------------------------------------------------
  // BACKGROUND
  // -----------------------------------------------------------
  _renderBackground(ctx, config, size) {
    if (config.background.transparent) return;
    ctx.save();
    ctx.fillStyle = config.background.color;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();
  }

  // -----------------------------------------------------------
  // RING RENDERING
  // -----------------------------------------------------------
  _renderRing(ctx, cx, cy, radius, ring) {
    if (!ring.visible || radius <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = ring.color;
    ctx.lineWidth = ring.thickness;

    if (ring.style === 'dashed') {
      ctx.setLineDash([ring.thickness * 2.5, ring.thickness * 1.5]);
    } else if (ring.style === 'dotted') {
      ctx.setLineDash([ring.thickness * 0.5, ring.thickness * 2]);
      ctx.lineCap = 'round';
    } else {
      ctx.setLineDash([]);
    }

    ctx.stroke();

    // Double line: draw second concentric stroke
    if (ring.style === 'double') {
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(cx, cy, radius - ring.thickness - 3, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(1, ring.thickness * 0.6);
      ctx.stroke();
    }

    ctx.restore();
  }

  // -----------------------------------------------------------
  // DOTS RING
  // -----------------------------------------------------------
  _renderDotRing(ctx, cx, cy, radius, config) {
    if (radius <= 0) return;
    ctx.save();
    const count = config.dotCount;
    const dotR = Math.max(1.5, (2 * Math.PI * radius) / count / 4);
    ctx.fillStyle = config.dotColor;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.arc(x, y, dotR, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // -----------------------------------------------------------
  // MEASURE total arc angle for a text + config (used by both
  // _drawArcText and _renderArcTextFull so separators align)
  // -----------------------------------------------------------
  _measureArcSpan(ctx, text, radius, textConfig) {
    const isRTL = textConfig.direction === 'rtl';
    const spacing = textConfig.letterSpacing || 0;
    ctx.font = `${textConfig.weight} ${textConfig.size}px '${textConfig.font}'`;

    if (isRTL) {
      // word-level measurement
      const words = text.trim().split(/\s+/).filter(Boolean);
      const spaceW = ctx.measureText(' ').width + spacing;
      const totalW = words.reduce((s, w) => s + ctx.measureText(w).width + spacing, 0)
                    + spaceW * Math.max(0, words.length - 1);
      return totalW / radius;
    } else {
      // char-level measurement
      const chars = this._splitChars(text);
      const totalW = chars.reduce((s, ch) => s + ctx.measureText(ch).width + spacing, 0);
      return totalW / radius;
    }
  }

  // Split a string into grapheme clusters (handles emoji/combining chars)
  _splitChars(text) {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
      return [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(text)]
               .map(s => s.segment);
    }
    return [...text];
  }

  // -----------------------------------------------------------
  // CORE ARC TEXT
  //   LTR → character-by-character (smooth curve, correct tilt)
  //   RTL → word-by-word (preserves Arabic ligature shaping)
  // Arc angle mapping:
  //   ctx.rotate(θ) + ctx.translate(0, -r) places text at canvas
  //   angle (θ - π/2).  Top  = canvas -π/2  → θ = 0
  //                     Bottom = canvas +π/2  → θ = π
  // -----------------------------------------------------------
  _drawArcText(ctx, text, radius, cx, cy, position, textConfig) {
    if (!text || !text.trim()) return;

    const isBottom  = position === 'bottom';
    const isRTL     = textConfig.direction === 'rtl';
    const spacing   = textConfig.letterSpacing || 0;
    const centerA   = isBottom ? Math.PI : 0;

    ctx.save();
    ctx.font        = `${textConfig.weight} ${textConfig.size}px '${textConfig.font}'`;
    ctx.fillStyle   = textConfig.color;
    ctx.textAlign   = 'center';
    ctx.textBaseline = 'middle';

    // ── helper: place one token (char or word) at arc angle ──
    const placeToken = (token, midAngle) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);
      ctx.translate(0, -radius);
      if (isBottom) ctx.rotate(Math.PI); // flip upright on bottom arc
      ctx.fillText(token, 0, 0);
      ctx.restore();
    };

    if (isRTL) {
      // ── ARABIC: word-by-word (ligatures must not be broken) ──
      const words  = text.trim().split(/\s+/).filter(Boolean).reverse();
      const spaceW = ctx.measureText(' ').width + spacing;
      const widths = words.map(w => ctx.measureText(w).width + spacing);
      const total  = widths.reduce((a, b) => a + b, 0) + spaceW * Math.max(0, words.length - 1);
      let cur = centerA - total / radius / 2;

      ctx.direction = 'rtl';
      words.forEach((word, i) => {
        const wA = widths[i] / radius;
        placeToken(word, cur + wA / 2);
        cur += wA + spaceW / radius;
      });

    } else {
      // ── LTR: character-by-character for tight arc curvature ──
      const chars  = this._splitChars(text);
      const widths = chars.map(ch => ctx.measureText(ch).width + spacing);
      const total  = widths.reduce((a, b) => a + b, 0);
      let cur = centerA - total / radius / 2;

      ctx.direction = 'ltr';
      chars.forEach((ch, i) => {
        const cA = widths[i] / radius;
        placeToken(ch, cur + cA / 2);
        cur += cA;
      });
    }

    ctx.restore();
  }

  // -----------------------------------------------------------
  // ARC TEXT — FULL (text + separators on both sides)
  // -----------------------------------------------------------
  _renderArcTextFull(ctx, textConfig, cx, cy, radius, position) {
    if (!textConfig.text) return;

    const r       = radius + (textConfig.radiusOffset || 0);
    const isBottom = position === 'bottom';
    const centerA  = isBottom ? Math.PI : 0;

    // Measure span using the same strategy as _drawArcText
    const textAngleSpan = this._measureArcSpan(ctx, textConfig.text, r, textConfig);

    // Draw separators flanking the text
    if (textConfig.separatorCount > 0 && textConfig.separatorSymbol) {
      const half = textAngleSpan / 2;
      const gap  = Math.PI * 0.04;
      this._drawSeparators(ctx, textConfig, cx, cy, r, centerA + half + gap,  1, isBottom);
      this._drawSeparators(ctx, textConfig, cx, cy, r, centerA - half - gap, -1, isBottom);
    }

    // Draw the arc text
    this._drawArcText(ctx, textConfig.text, r, cx, cy, position, textConfig);
  }

  // -----------------------------------------------------------
  // SEPARATORS (on one side)
  // -----------------------------------------------------------
  _drawSeparators(ctx, textConfig, cx, cy, radius, startAngle, direction, isBottom) {
    const count = textConfig.separatorCount;
    if (!count || !textConfig.separatorSymbol) return;

    ctx.save();
    ctx.font = `${textConfig.weight} ${textConfig.size * 0.85}px serif`;
    ctx.fillStyle = textConfig.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const symW = ctx.measureText(textConfig.separatorSymbol).width;
    const symAngle = (symW + 4) / radius;
    let angle = startAngle;

    for (let i = 0; i < count; i++) {
      const a = angle;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.translate(0, -radius); // same mapping for both top and bottom
      if (isBottom) ctx.rotate(Math.PI); // flip symbol upright on bottom arc
      ctx.fillText(textConfig.separatorSymbol, 0, 0);
      ctx.restore();
      angle += direction * symAngle;
    }
    ctx.restore();
  }

  // -----------------------------------------------------------
  // CENTER LINES
  // -----------------------------------------------------------
  _renderCenterLines(ctx, lines, cx, cy, availR, config) {
    const spacing = config.lineSpacing || 1.6;
    // Filter non-empty lines
    const activeLines = lines.filter(l => l.text && l.text.trim());
    if (!activeLines.length) return;

    // Compute total height
    const lineHeights = activeLines.map(l => l.size * spacing);
    const totalH = lineHeights.reduce((a, b) => a + b, 0);

    // Start y: vertically center the group
    // If emblem is present, shift text down
    const hasEmblem = (config.logo.image || (config.emblem.type && config.emblem.type !== 'none'));
    const emblemShift = hasEmblem ? Math.abs(config.emblem.yOffset || -18) + config.emblem.size + 8 : 0;

    let startY = cy - totalH / 2 + (hasEmblem ? emblemShift * 0.4 : 0) + (config.centerYOffset || 0);

    activeLines.forEach((line, i) => {
      ctx.save();
      ctx.font = `${line.weight} ${line.size}px '${line.font}'`;
      ctx.fillStyle = line.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      // Auto-detect RTL
      const isArabic = /[\u0600-\u06FF]/.test(line.text);
      ctx.direction = isArabic ? 'rtl' : 'ltr';

      // Clip to inner circle
      ctx.beginPath();
      ctx.arc(cx, cy, availR, 0, Math.PI * 2);
      ctx.clip();

      ctx.fillText(line.text, cx, startY);
      ctx.restore();

      startY += lineHeights[i];
    });
  }

  // -----------------------------------------------------------
  // LOGO
  // -----------------------------------------------------------
  _renderLogo(ctx, logoConfig, cx, cy) {
    if (!logoConfig.image) return;
    ctx.save();
    ctx.globalAlpha = logoConfig.opacity;
    const s = logoConfig.size;
    const yo = logoConfig.yOffset || 0;
    ctx.drawImage(logoConfig.image, cx - s / 2, cy - s / 2 + yo, s, s);
    ctx.restore();
  }

  // -----------------------------------------------------------
  // CENTER DIVIDER LINE
  // -----------------------------------------------------------
  _renderCenterDivider(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.65, cy);
    ctx.lineTo(cx + r * 0.65, cy);
    ctx.stroke();
    ctx.restore();
  }

  // -----------------------------------------------------------
  // WATERMARK
  // -----------------------------------------------------------
  _renderWatermark(ctx, text, cx, cy, innerR, size) {
    if (!text) return;
    ctx.save();
    ctx.globalAlpha = 0.07;
    ctx.fillStyle = '#1a1a1a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.floor(innerR * 0.25);
    ctx.font = `bold ${fontSize}px 'Roboto', sans-serif`;
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 5);
    ctx.fillText(text.toUpperCase(), 0, 0);
    ctx.restore();
  }
}

// ============================================================
// STATE
// ============================================================
let config = JSON.parse(JSON.stringify({
  ...DEFAULT_CONFIG,
  logo: { image: null, size: 70, opacity: 1.0, yOffset: 0 }
}));

let renderer;
let renderScheduled = false;
let previewScale = 1.0;
let previewBgMode = 'white'; // 'white' | 'checkered' | 'dark'

// ============================================================
// RENDER SCHEDULING
// ============================================================
function scheduleRender() {
  if (renderScheduled) return;
  renderScheduled = true;
  requestAnimationFrame(() => {
    renderer.render(config);
    updateStatus();
    renderScheduled = false;
  });
}

// ============================================================
// READ CONTROLS INTO CONFIG
// ============================================================
function readConfig() {
  // Shape
  config.shape    = v('ctrl-shape');
  config.size     = +v('ctrl-size');
  config.padding  = +v('ctrl-padding');
  config.outerGap = +v('ctrl-outer-gap');
  config.innerGap = +v('ctrl-inner-gap');
  config.rotation = +v('ctrl-rotation');

  // Rings
  for (const ring of ['outer', 'middle', 'inner']) {
    const key = ring + 'Ring';
    config[key].visible   = document.getElementById(`ctrl-${ring}-visible`).checked;
    config[key].color     = v(`ctrl-${ring}-color`);
    config[key].thickness = +v(`ctrl-${ring}-thickness`);
    config[key].style     = v(`ctrl-${ring}-style`);
  }

  // Top text
  config.topText.text          = v('ctrl-top-text');
  config.topText.direction     = v('ctrl-top-dir');
  config.topText.font          = v('ctrl-top-font');
  config.topText.weight        = v('ctrl-top-weight');
  config.topText.size          = +v('ctrl-top-size');
  config.topText.color         = v('ctrl-top-color');
  config.topText.radiusOffset  = +v('ctrl-top-radius-offset');
  config.topText.letterSpacing = +v('ctrl-top-spacing');
  config.topText.lane          = v('ctrl-top-lane');

  // Bottom text
  config.bottomText.text          = v('ctrl-bottom-text');
  config.bottomText.direction     = v('ctrl-bottom-dir');
  config.bottomText.font          = v('ctrl-bottom-font');
  config.bottomText.weight        = v('ctrl-bottom-weight');
  config.bottomText.size          = +v('ctrl-bottom-size');
  config.bottomText.color         = v('ctrl-bottom-color');
  config.bottomText.radiusOffset  = +v('ctrl-bottom-radius-offset');
  config.bottomText.letterSpacing = +v('ctrl-bottom-spacing');
  config.bottomText.lane          = v('ctrl-bottom-lane');

  // Center lines
  for (let i = 0; i < 4; i++) {
    config.centerLines[i].text   = v(`ctrl-c${i}-text`);
    config.centerLines[i].font   = v(`ctrl-c${i}-font`);
    config.centerLines[i].weight = v(`ctrl-c${i}-weight`);
    config.centerLines[i].size   = +v(`ctrl-c${i}-size`);
    config.centerLines[i].color  = v(`ctrl-c${i}-color`);
  }
  config.lineSpacing    = +v('ctrl-line-spacing');
  config.centerYOffset  = +v('ctrl-center-y');

  // Logo
  config.logo.size    = +v('ctrl-logo-size');
  config.logo.opacity = +v('ctrl-logo-opacity') / 100;
  config.logo.yOffset = +v('ctrl-logo-y');

  // Emblem
  config.emblem.type    = v('ctrl-emblem-type');
  config.emblem.color   = v('ctrl-emblem-color');
  config.emblem.size    = +v('ctrl-emblem-size');
  config.emblem.yOffset = +v('ctrl-emblem-y');
  config.emblem.circle  = document.getElementById('ctrl-emblem-circle').checked;

  // Background
  config.background.transparent = document.getElementById('ctrl-bg-transparent').checked;
  config.background.color       = v('ctrl-bg-color');

  // Stamp tint
  config.stampTint  = document.getElementById('ctrl-stamp-tint').checked;
  config.stampColor = v('ctrl-stamp-color');

  // Advanced
  config.centerDivider = document.getElementById('ctrl-center-divider').checked;
  config.dividerColor  = v('ctrl-divider-color');
  config.outerDots     = document.getElementById('ctrl-outer-dots').checked;
  config.dotCount      = +v('ctrl-dot-count');
  config.dotColor      = v('ctrl-dot-color');
  config.watermark     = v('ctrl-watermark');
}

function v(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}

// ============================================================
// SYNC DOM → CONFIG (range displays)
// ============================================================
function updateRangeDisplays() {
  const pairs = [
    ['ctrl-size', 'ctrl-size-val'],
    ['ctrl-padding', 'ctrl-padding-val'],
    ['ctrl-outer-gap', 'ctrl-outer-gap-val'],
    ['ctrl-inner-gap', 'ctrl-inner-gap-val'],
    ['ctrl-outer-thickness', 'ctrl-outer-thickness-val'],
    ['ctrl-middle-thickness', 'ctrl-middle-thickness-val'],
    ['ctrl-inner-thickness', 'ctrl-inner-thickness-val'],
    ['ctrl-top-size', 'ctrl-top-size-val'],
    ['ctrl-top-radius-offset', 'ctrl-top-radius-offset-val'],
    ['ctrl-top-spacing', 'ctrl-top-spacing-val'],
    ['ctrl-bottom-size', 'ctrl-bottom-size-val'],
    ['ctrl-bottom-radius-offset', 'ctrl-bottom-radius-offset-val'],
    ['ctrl-bottom-spacing', 'ctrl-bottom-spacing-val'],
    ['ctrl-c0-size', 'ctrl-c0-size-val'],
    ['ctrl-c1-size', 'ctrl-c1-size-val'],
    ['ctrl-c2-size', 'ctrl-c2-size-val'],
    ['ctrl-c3-size', 'ctrl-c3-size-val'],
    ['ctrl-line-spacing', 'ctrl-line-spacing-val'],
    ['ctrl-center-y', 'ctrl-center-y-val'],
    ['ctrl-logo-size', 'ctrl-logo-size-val'],
    ['ctrl-logo-opacity', 'ctrl-logo-opacity-val'],
    ['ctrl-logo-y', 'ctrl-logo-y-val'],
    ['ctrl-emblem-size', 'ctrl-emblem-size-val'],
    ['ctrl-emblem-y', 'ctrl-emblem-y-val'],
    ['ctrl-sep-top-count', 'ctrl-sep-top-count-val'],
    ['ctrl-sep-bottom-count', 'ctrl-sep-bottom-count-val'],
    ['ctrl-dot-count', 'ctrl-dot-count-val'],
  ];

  pairs.forEach(([inputId, displayId]) => {
    const input = document.getElementById(inputId);
    const display = document.getElementById(displayId);
    if (input && display) display.textContent = input.value;
  });

  const rotInput = document.getElementById('ctrl-rotation');
  const rotVal = document.getElementById('ctrl-rotation-val');
  if (rotInput && rotVal) rotVal.textContent = rotInput.value + '°';
}

// ============================================================
// COLOR INPUT SYNC (color picker ↔ hex text)
// ============================================================
function setupColorSync(colorId, hexId) {
  const colorEl = document.getElementById(colorId);
  const hexEl = document.getElementById(hexId);
  if (!colorEl || !hexEl) return;

  colorEl.addEventListener('input', () => {
    hexEl.value = colorEl.value;
    readConfig();
    scheduleRender();
  });

  hexEl.addEventListener('input', () => {
    const val = hexEl.value.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(val)) {
      colorEl.value = val;
      readConfig();
      scheduleRender();
    }
  });
}

// ============================================================
// THEME APPLICATION
// ============================================================
function applyTheme(name) {
  const t = THEMES[name];
  if (!t) return;

  // Update ring colors
  for (const ring of ['outer', 'middle', 'inner']) {
    setColorControl(`ctrl-${ring}-color`, `ctrl-${ring}-color-hex`, t.ringColor);
  }

  // Arc text colors
  setColorControl('ctrl-top-color', 'ctrl-top-color-hex', t.textColor);
  setColorControl('ctrl-bottom-color', 'ctrl-bottom-color-hex', t.textColor);

  // Center line colors
  for (let i = 0; i < 3; i++) {
    setColorControl(`ctrl-c${i}-color`, `ctrl-c${i}-color-hex`, t.centerColor);
  }

  // Emblem color
  setColorControl('ctrl-emblem-color', 'ctrl-emblem-color-hex', t.emblemColor);

  // Background
  setColorControl('ctrl-bg-color', 'ctrl-bg-color-hex', t.bg || '#ffffff');
  document.getElementById('ctrl-bg-transparent').checked = false;

  // Mark active theme
  document.querySelectorAll('.theme-pill').forEach(p => {
    p.classList.toggle('active', p.dataset.theme === name);
  });

  readConfig();
  scheduleRender();
}

function setColorControl(colorId, hexId, value) {
  const c = document.getElementById(colorId);
  const h = document.getElementById(hexId);
  if (c) c.value = value;
  if (h) h.value = value;
}

// ============================================================
// DOWNLOAD
// ============================================================
function download() {
  const resolution = +document.getElementById('dl-resolution').value;
  const bgMode = document.getElementById('dl-bg').value;

  readConfig();

  const exportConfig = JSON.parse(JSON.stringify({
    ...config,
    size: resolution,
    logo: { ...config.logo, image: config.logo.image } // image object not serializable, keep ref
  }));

  // Restore image reference
  exportConfig.logo.image = config.logo.image;

  // Override background for export
  if (bgMode === 'white') {
    exportConfig.background = { transparent: false, color: '#ffffff' };
  } else if (bgMode === 'transparent') {
    exportConfig.background = { transparent: true, color: '#ffffff' };
  }
  // 'current' = use config as-is

  const offscreen = renderer.renderOffscreen(exportConfig, resolution);

  const link = document.createElement('a');
  link.href = offscreen.toDataURL('image/png');
  link.download = `seal-${resolution}px.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Visual feedback
  const btn = document.getElementById('btn-download');
  const orig = btn.innerHTML;
  btn.innerHTML = '&#10003; Downloaded!';
  btn.style.background = '#2d8a4e';
  setTimeout(() => {
    btn.innerHTML = orig;
    btn.style.background = '';
  }, 1800);
}

// ============================================================
// STATUS BAR
// ============================================================
function updateStatus() {
  const shapeEl = document.getElementById('status-shape');
  const sizeEl  = document.getElementById('status-size');
  if (shapeEl) {
    const shapes = { circle: '&#11044; Circle', oval: '&#11044; Oval', rect: '&#9635; Rect' };
    shapeEl.innerHTML = shapes[config.shape] || config.shape;
  }
  if (sizeEl) sizeEl.textContent = config.size + ' px';
}

// ============================================================
// SECTION TOGGLE
// ============================================================
function toggleSection(header) {
  const section = header.closest('.section');
  section.classList.toggle('open');
}

// ============================================================
// ZOOM
// ============================================================
function setZoom(factor) {
  const canvas = document.getElementById('seal-canvas');
  previewScale = Math.max(0.3, Math.min(2.0, previewScale * factor));
  const base = Math.min(window.innerWidth - 380, window.innerHeight - 120);
  const size = Math.min(base, 540);
  canvas.style.width  = Math.round(size * previewScale) + 'px';
  canvas.style.height = Math.round(size * previewScale) + 'px';
}

// ============================================================
// TOGGLE PREVIEW BACKGROUND
// ============================================================
function togglePreviewBg() {
  const wrapper = document.getElementById('canvas-wrapper');
  const hint = document.getElementById('canvas-bg-hint');
  const modes = ['white', 'checkered', 'dark'];
  const idx = (modes.indexOf(previewBgMode) + 1) % modes.length;
  previewBgMode = modes[idx];

  wrapper.classList.remove('canvas-transparent-bg');
  wrapper.style.background = '';

  if (previewBgMode === 'checkered') {
    wrapper.classList.add('canvas-transparent-bg');
    if (hint) hint.textContent = 'Transparent BG';
  } else if (previewBgMode === 'dark') {
    wrapper.style.background = '#2a2a2a';
    if (hint) hint.textContent = 'Dark BG';
  } else {
    if (hint) hint.textContent = 'White BG';
  }
}

// ============================================================
// LOGO UPLOAD
// ============================================================
function setupLogoUpload() {
  const fileInput = document.getElementById('ctrl-logo-upload');
  const previewImg = document.getElementById('logo-preview-img');
  const uploadText = document.getElementById('logo-upload-text');
  const removeBtn = document.getElementById('btn-remove-logo');

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const objectURL = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      config.logo.image = img;
      // Show preview
      previewImg.src = objectURL;
      previewImg.style.display = 'block';
      uploadText.style.display = 'none';
      removeBtn.style.display = 'block';
      scheduleRender();
    };
    img.onerror = () => {
      alert('Could not load image. Please try a different file.');
    };
    img.src = objectURL;
  });

  removeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    config.logo.image = null;
    fileInput.value = '';
    previewImg.style.display = 'none';
    previewImg.src = '';
    uploadText.style.display = '';
    removeBtn.style.display = 'none';
    scheduleRender();
  });
}

// ============================================================
// SEPARATOR BUTTONS
// ============================================================
function setupSeparatorButtons() {
  // Top separators
  document.querySelectorAll('[data-sep-top]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sep-top]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      config.topText.separatorSymbol = btn.dataset.sepTop;
      scheduleRender();
    });
  });

  // Bottom separators
  document.querySelectorAll('[data-sep-bottom]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-sep-bottom]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      config.bottomText.separatorSymbol = btn.dataset.sepBottom;
      scheduleRender();
    });
  });

  // Sep count ranges
  document.getElementById('ctrl-sep-top-count').addEventListener('input', (e) => {
    document.getElementById('ctrl-sep-top-count-val').textContent = e.target.value;
    config.topText.separatorCount = +e.target.value;
    scheduleRender();
  });
  document.getElementById('ctrl-sep-bottom-count').addEventListener('input', (e) => {
    document.getElementById('ctrl-sep-bottom-count-val').textContent = e.target.value;
    config.bottomText.separatorCount = +e.target.value;
    scheduleRender();
  });
}

// ============================================================
// MAIN EVENT WIRING
// ============================================================
function wireEvents() {
  const panel = document.getElementById('controls-panel');

  // Main input delegation
  panel.addEventListener('input', (e) => {
    updateRangeDisplays();
    readConfig();
    scheduleRender();
  });

  panel.addEventListener('change', (e) => {
    readConfig();
    scheduleRender();
  });

  // Color sync pairs
  const colorPairs = [
    ['ctrl-outer-color', 'ctrl-outer-color-hex'],
    ['ctrl-middle-color', 'ctrl-middle-color-hex'],
    ['ctrl-inner-color', 'ctrl-inner-color-hex'],
    ['ctrl-top-color', 'ctrl-top-color-hex'],
    ['ctrl-bottom-color', 'ctrl-bottom-color-hex'],
    ['ctrl-c0-color', 'ctrl-c0-color-hex'],
    ['ctrl-c1-color', 'ctrl-c1-color-hex'],
    ['ctrl-c2-color', 'ctrl-c2-color-hex'],
    ['ctrl-c3-color', 'ctrl-c3-color-hex'],
    ['ctrl-emblem-color', 'ctrl-emblem-color-hex'],
    ['ctrl-bg-color', 'ctrl-bg-color-hex'],
    ['ctrl-divider-color', 'ctrl-divider-color-hex'],
    ['ctrl-dot-color', 'ctrl-dot-color-hex'],
  ];
  colorPairs.forEach(([cId, hId]) => setupColorSync(cId, hId));

  // Theme pills
  document.querySelectorAll('.theme-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const name = pill.dataset.theme;
      if (name !== 'custom') applyTheme(name);
    });
  });

  // Download
  document.getElementById('btn-download').addEventListener('click', download);

  // Zoom
  document.getElementById('btn-zoom-in').addEventListener('click',  () => setZoom(1.2));
  document.getElementById('btn-zoom-out').addEventListener('click', () => setZoom(1 / 1.2));
  document.getElementById('btn-reset-zoom').addEventListener('click', () => {
    previewScale = 1.0;
    const canvas = document.getElementById('seal-canvas');
    canvas.style.width = '';
    canvas.style.height = '';
  });

  // Preview BG toggle
  document.getElementById('btn-toggle-bg').addEventListener('click', togglePreviewBg);

  // Separator buttons
  setupSeparatorButtons();

  // Logo upload
  setupLogoUpload();
}

// ============================================================
// INITIALIZATION
// ============================================================
function init() {
  const canvas = document.getElementById('seal-canvas');
  renderer = new SealRenderer(canvas);

  wireEvents();
  updateRangeDisplays();
  readConfig();

  // Initial render (may use system fonts until Google Fonts load)
  scheduleRender();

  // Fonts loaded → re-render with correct Arabic fonts
  document.addEventListener('fonts-loaded', () => {
    const fontStatus = document.getElementById('status-fonts');
    if (fontStatus) fontStatus.textContent = 'Fonts ready';
    scheduleRender();
  });

  // Hide loading overlay
  const fontLoading = document.getElementById('font-loading');
  if (fontLoading) {
    // Hide after fonts or after 3s max
    const hideOverlay = () => {
      fontLoading.classList.add('hidden');
      setTimeout(() => fontLoading.remove(), 500);
    };
    document.addEventListener('fonts-loaded', hideOverlay);
    setTimeout(hideOverlay, 3500);
  }
}

// Start when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Expose globally for inline handlers
window.toggleSection = toggleSection;
