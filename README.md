# Seal Generator

A fully client-side, commercial-grade official seal generator. No server, no dependencies, no build step — open `index.html` in any modern browser and start designing.

---

## Features

### Seal Design
- **3 shapes** — Circle (standard), Oval, Rounded Rectangle
- **3 concentric rings** — each independently configurable: color, thickness, style (solid / double / dashed / dotted)
- **2 independent ring lane gaps** — Outer Lane (between outer & middle rings) and Inner Lane (between middle & inner rings), each resizable via slider
- **Decorative dot ring** — optional ring of evenly-spaced dots outside the outer ring

### Arc Text (Curved)
- **Top arc** and **Bottom arc** — each fully independent
- **Lane selection** — choose which ring gap each arc text lives in (Outer Lane or Inner Lane)
- **Bilingual support** — English and Arabic simultaneously
  - LTR (English/Latin): character-by-character rendering for smooth, tightly curved text
  - RTL (Arabic): word-by-word rendering to preserve ligature shaping (لا, etc.)
- **Per-arc controls**: font, weight, size, color, direction (LTR/RTL), letter spacing, radius offset
- **Separator symbols** — ★ • ◆ ✦ ❋ ⬥ ✿ ⊕ — placed symmetrically flanking the text, with count control
- Font size is automatically clamped to fit within the selected lane

### Center Content
- **4 text lines** — each with independent font, weight, size, and color
- **Y Offset** slider — move the entire center text block up or down
- **Auto RTL detection** — Arabic text is automatically right-aligned
- **Center divider line** — optional horizontal rule between emblem and text

### Logo & Emblem
- **Logo upload** — PNG, JPG, or SVG; size, opacity, and Y-offset controls
- **7 built-in emblems** (drawn with Canvas API, no image files):
  - Star, Eagle, Crescent Moon, Scale of Justice, Diamond, Shield, Crown
- **Emblem circle** — optional ring drawn behind the emblem

### Colors & Themes
- **7 one-click themes**: Gold, Navy, Red, Black, Green, Purple, Maroon
- **Per-element color pickers** with hex input for every ring, text, and emblem
- **Stamp ink tint** — multiply-blend a traditional ink color (red, blue, black, gold, green) over the entire seal
- **Background** — white, transparent, or custom color

### Advanced
- **Global rotation** (0–360°)
- **Watermark text** — faint diagonal text across the center
- **Decorative outer dot ring** with adjustable dot count and color

### Export / Download
- **PNG download** at 500 × 500, 1000 × 1000, 2000 × 2000, or 3000 × 3000 px
- **Background options** — white, transparent (true PNG alpha), or current canvas background
- **Resolution-independent rendering** — all pixel values (font sizes, ring thicknesses, gaps, offsets) scale proportionally so the downloaded image is a pixel-perfect match of the preview at any resolution

---

## File Structure

```
seal/
├── index.html     — Layout, controls, Google Fonts imports
├── style.css      — CSS grid layout, collapsible panel, control styling
├── app.js         — SealRenderer class, UI wiring, download logic
├── emblems.js     — 7 built-in emblem drawing functions (Canvas API)
├── fonts.js       — Arabic + Latin font preloader (document.fonts API)
└── README.md      — This file
```

No `node_modules`, no `package.json`, no bundler.

---

## Usage

### Running locally
Simply open `index.html` in any modern browser:

```bash
# Option 1: direct file open
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows

# Option 2: local HTTP server (if you prefer)
python3 -m http.server 8080
# then open http://localhost:8080
```

### Downloading the seal
1. Set **resolution** in the top bar (1000px recommended for most uses, 2000px for print)
2. Set **background** (white for documents, transparent for overlay use)
3. Click **Download PNG**

---

## Arabic Text Notes

Arabic is rendered at the **word level** (not character level) to preserve ligature shaping. The browser's text shaper handles initial/medial/final character forms and ligatures (e.g., لا) correctly when a full word is passed to `fillText()`.

For the bottom arc, Arabic reads right-to-left, so:
- Set **Direction** to `RTL`
- The word order is automatically reversed before placement on the arc
- Each word is rotated and flipped upright along the bottom curve

---

## Technical Notes

### Resolution scaling
All measurements (font sizes, ring thicknesses, gap sizes, offsets, emblem sizes) are authored at a **480 px base size**. At render time a `scale = exportSize / 480` factor is computed and applied to every pixel value before drawing. This ensures the 2000 px download is visually identical to the 480 px preview.

### Arc text placement math
`ctx.rotate(θ)` followed by `ctx.translate(0, -r)` places a point at canvas angle `θ − π/2`:
- Top arc center → `θ = 0` (maps to 12 o'clock)
- Bottom arc center → `θ = π` (maps to 6 o'clock)

Bottom arc characters are flipped 180° (`ctx.rotate(Math.PI)`) after translation so they read right-side up.

### Font loading
Arabic fonts (Amiri, Cairo, Noto Naskh Arabic) are loaded via Google Fonts. `fonts.js` uses `document.fonts.load()` with explicit weight/family combinations to force the browser to download the font data before the first render. A loading overlay is shown until fonts are ready (max 3.5 s timeout fallback).

---

## Default Seal Data

| Field         | Value                      |
|---------------|----------------------------|
| Top arc       | Ramz Technology            |
| Bottom arc    | رمز للتقنية                |
| Center line 1 | Ramz Technology            |
| Center line 2 | رمز للتقنية                |
| Center line 3 | Software & AI Solutions    |
| Center line 4 | CR: 1010101010             |

---

## Browser Support

Requires a modern browser with support for:
- HTML5 Canvas API (`CanvasRenderingContext2D`)
- `document.fonts` / FontFace API
- `Intl.Segmenter` (grapheme cluster splitting — Chrome 87+, Firefox 78+, Safari 14.1+)
- CSS Grid

Tested on Chrome, Edge, and Firefox (latest versions).

---

## License

MIT — free to use, modify, and distribute.
