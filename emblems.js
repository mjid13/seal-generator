// emblems.js — Built-in emblem drawing functions
// Each function receives (ctx, cx, cy, size, color) and draws on the canvas
'use strict';

window.Emblems = {

  none() {},

  star(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    const points = 5;
    const outerR = size;
    const innerR = size * 0.4;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI / points) - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  crescent(ctx, cx, cy, size, color) {
    ctx.save();
    // Create a temporary offscreen for composite
    const tmp = document.createElement('canvas');
    tmp.width = ctx.canvas.width;
    tmp.height = ctx.canvas.height;
    const t = tmp.getContext('2d');
    t.scale(ctx.getTransform ? 1 : 1, 1); // keep same scale
    t.fillStyle = color;
    t.beginPath();
    t.arc(cx, cy, size, 0, Math.PI * 2);
    t.fill();
    t.globalCompositeOperation = 'destination-out';
    t.beginPath();
    t.arc(cx + size * 0.38, cy - size * 0.1, size * 0.82, 0, Math.PI * 2);
    t.fill();
    ctx.drawImage(tmp, 0, 0);
    ctx.restore();
  },

  eagle(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    const s = size;

    // Body (ellipse)
    ctx.beginPath();
    ctx.ellipse(cx, cy + s * 0.1, s * 0.28, s * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left wing
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.25, cy);
    ctx.bezierCurveTo(
      cx - s * 0.7, cy - s * 0.15,
      cx - s * 1.0, cy - s * 0.05,
      cx - s * 0.9, cy + s * 0.2
    );
    ctx.bezierCurveTo(
      cx - s * 0.7, cy + s * 0.35,
      cx - s * 0.4, cy + s * 0.3,
      cx - s * 0.25, cy + s * 0.2
    );
    ctx.closePath();
    ctx.fill();

    // Right wing (mirror)
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.25, cy);
    ctx.bezierCurveTo(
      cx + s * 0.7, cy - s * 0.15,
      cx + s * 1.0, cy - s * 0.05,
      cx + s * 0.9, cy + s * 0.2
    );
    ctx.bezierCurveTo(
      cx + s * 0.7, cy + s * 0.35,
      cx + s * 0.4, cy + s * 0.3,
      cx + s * 0.25, cy + s * 0.2
    );
    ctx.closePath();
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.3, s * 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Beak
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.13, cy - s * 0.3);
    ctx.lineTo(cx + s * 0.35, cy - s * 0.22);
    ctx.lineTo(cx + s * 0.13, cy - s * 0.2);
    ctx.closePath();
    ctx.fill();

    // Left talon
    ctx.lineWidth = s * 0.04;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.12, cy + s * 0.48);
    ctx.lineTo(cx - s * 0.22, cy + s * 0.62);
    ctx.moveTo(cx - s * 0.12, cy + s * 0.48);
    ctx.lineTo(cx - s * 0.06, cy + s * 0.63);
    ctx.moveTo(cx - s * 0.12, cy + s * 0.48);
    ctx.lineTo(cx + s * 0.02, cy + s * 0.62);
    ctx.stroke();

    // Right talon
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.12, cy + s * 0.48);
    ctx.lineTo(cx + s * 0.22, cy + s * 0.62);
    ctx.moveTo(cx + s * 0.12, cy + s * 0.48);
    ctx.lineTo(cx + s * 0.06, cy + s * 0.63);
    ctx.moveTo(cx + s * 0.12, cy + s * 0.48);
    ctx.lineTo(cx - s * 0.02, cy + s * 0.62);
    ctx.stroke();

    ctx.restore();
  },

  scale(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = size * 0.06;
    ctx.lineCap = 'round';

    const s = size;

    // Vertical post
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.85);
    ctx.lineTo(cx, cy + s * 0.7);
    ctx.stroke();

    // Horizontal beam
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.75, cy - s * 0.4);
    ctx.lineTo(cx + s * 0.75, cy - s * 0.4);
    ctx.stroke();

    // Top knob
    ctx.beginPath();
    ctx.arc(cx, cy - s * 0.85, s * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Left chain
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.75, cy - s * 0.4);
    ctx.lineTo(cx - s * 0.6, cy + s * 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.75, cy - s * 0.4);
    ctx.lineTo(cx - s * 0.9, cy + s * 0.15);
    ctx.stroke();

    // Left pan
    ctx.beginPath();
    ctx.arc(cx - s * 0.75, cy + s * 0.2, s * 0.18, 0, Math.PI);
    ctx.stroke();

    // Right chain
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.75, cy - s * 0.4);
    ctx.lineTo(cx + s * 0.6, cy + s * 0.15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.75, cy - s * 0.4);
    ctx.lineTo(cx + s * 0.9, cy + s * 0.15);
    ctx.stroke();

    // Right pan (slightly lower to show balance in use)
    ctx.beginPath();
    ctx.arc(cx + s * 0.75, cy + s * 0.24, s * 0.18, 0, Math.PI);
    ctx.stroke();

    // Base
    ctx.lineWidth = size * 0.07;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.3, cy + s * 0.7);
    ctx.lineTo(cx + s * 0.3, cy + s * 0.7);
    ctx.stroke();

    ctx.restore();
  },

  diamond(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    const s = size;
    // Outer diamond
    ctx.beginPath();
    ctx.moveTo(cx, cy - s);
    ctx.lineTo(cx + s * 0.65, cy);
    ctx.lineTo(cx, cy + s);
    ctx.lineTo(cx - s * 0.65, cy);
    ctx.closePath();
    ctx.fill();
    // Inner highlight
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.55);
    ctx.lineTo(cx + s * 0.3, cy);
    ctx.lineTo(cx, cy + s * 0.55);
    ctx.lineTo(cx - s * 0.3, cy);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  shield(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    const s = size;
    ctx.beginPath();
    // Top-left corner
    ctx.moveTo(cx - s * 0.7, cy - s * 0.7);
    // Top edge
    ctx.lineTo(cx + s * 0.7, cy - s * 0.7);
    // Right side curving to bottom point
    ctx.bezierCurveTo(
      cx + s * 0.7, cy + s * 0.2,
      cx + s * 0.3, cy + s * 0.6,
      cx, cy + s
    );
    // Left side curving back up
    ctx.bezierCurveTo(
      cx - s * 0.3, cy + s * 0.6,
      cx - s * 0.7, cy + s * 0.2,
      cx - s * 0.7, cy - s * 0.7
    );
    ctx.closePath();
    ctx.fill();

    // Inner border for depth
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = s * 0.06;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.52, cy - s * 0.52);
    ctx.lineTo(cx + s * 0.52, cy - s * 0.52);
    ctx.bezierCurveTo(
      cx + s * 0.52, cy + s * 0.12,
      cx + s * 0.22, cy + s * 0.48,
      cx, cy + s * 0.78
    );
    ctx.bezierCurveTo(
      cx - s * 0.22, cy + s * 0.48,
      cx - s * 0.52, cy + s * 0.12,
      cx - s * 0.52, cy - s * 0.52
    );
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  },

  crown(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    const s = size;
    ctx.beginPath();
    // Crown base band
    ctx.rect(cx - s * 0.75, cy + s * 0.2, s * 1.5, s * 0.45);
    ctx.fill();
    // Crown points
    ctx.beginPath();
    // Left point
    ctx.moveTo(cx - s * 0.75, cy + s * 0.2);
    ctx.lineTo(cx - s * 0.55, cy - s * 0.5);
    ctx.lineTo(cx - s * 0.35, cy + s * 0.2);
    // Middle-left point
    ctx.lineTo(cx - s * 0.15, cy - s * 0.75);
    ctx.lineTo(cx + s * 0.05, cy + s * 0.2);
    // Center point
    ctx.lineTo(cx + s * 0.25, cy - s * 0.9);
    ctx.lineTo(cx + s * 0.45, cy + s * 0.2);
    // Right point
    ctx.lineTo(cx + s * 0.65, cy - s * 0.5);
    ctx.lineTo(cx + s * 0.75, cy + s * 0.2);
    ctx.closePath();
    ctx.fill();

    // Gems
    const gemColor = color === '#c8a84b' ? '#fff' : '#c8a84b';
    [[cx - s*0.55, cy - s*0.5], [cx - s*0.15, cy - s*0.75], [cx + s*0.25, cy - s*0.9], [cx + s*0.65, cy - s*0.5]].forEach(([gx, gy]) => {
      ctx.fillStyle = gemColor;
      ctx.beginPath();
      ctx.arc(gx, gy, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }
};
