// shared neon palette + svg bits so every section looks like one set
const C = {
  bg: "#0e0a2e",
  bg2: "#151140",
  line: "#2e2766",
  cyan: "#5ee7ff",
  purple: "#7c5cff",
  violet: "#8f6bff",
  green: "#2ee6a8",
  text: "#c9d1ff",
  dim: "#8b86b8",
  yellow: "#ffd27a",
};

const MONO = `Consolas, Menlo, Monaco, "DejaVu Sans Mono", "Courier New", monospace`;
const SANS = `"Segoe UI", "Trebuchet MS", "Helvetica Neue", Arial, sans-serif`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// gradient + glow defs used by the cards
const defs = (id = "n") => `
    <linearGradient id="${id}-edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.purple}"/><stop offset=".5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.purple}"/>
    </linearGradient>
    <filter id="${id}-glow" x="-20%" y="-50%" width="140%" height="200%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>`;

// rounded neon frame around a card
const frame = (w, h, id = "n") =>
  `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16" fill="${C.bg}" stroke="url(#${id}-edge)" stroke-width="1.5" stroke-opacity=".8"/>`;

module.exports = { C, MONO, SANS, esc, defs, frame };
