// section titles + footer -> assets/sec-*.svg, assets/footer.svg
const fs = require("fs");
const path = require("path");
const { C, MONO, esc } = require("./theme");

const out = path.join(__dirname, "..", "assets");
const W = 880;

const SECTIONS = {
  whoami: "ABOUT ME",
  projects: "PROJECTS",
  room: "MY ROOM",
  stack: "TECH STACK",
  quote: "QUOTE OF THE DAY",
  stats: "GITHUB STATS",
};

function title(label) {
  const text = `‹ ${label} ›`;
  const half = (text.length * 14.3) / 2 + 22;
  const l = W / 2 - half;
  const r = W / 2 + half;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="54" viewBox="0 0 ${W} 54">
  <defs>
    <linearGradient id="fl" x1="40" y1="0" x2="${l}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${C.purple}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}"/>
    </linearGradient>
    <linearGradient id="fr" x1="${r}" y1="0" x2="${W - 40}" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.purple}" stop-opacity="0"/>
    </linearGradient>
    <filter id="g" x="-10%" y="-100%" width="120%" height="300%">
      <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g filter="url(#g)">
    <rect x="40" y="26" width="${l - 40}" height="2" fill="url(#fl)"/>
    <rect x="${r}" y="26" width="${W - 40 - r}" height="2" fill="url(#fr)"/>
    <rect x="${l - 4}" y="23" width="8" height="8" fill="${C.green}" transform="rotate(45 ${l} 27)"/>
    <rect x="${r - 4}" y="23" width="8" height="8" fill="${C.green}" transform="rotate(45 ${r} 27)"/>
    <text x="${W / 2}" y="32" text-anchor="middle" font-family='${MONO}' font-size="15" font-weight="700" letter-spacing="6" fill="${C.green}">${esc(text)}</text>
  </g>
</svg>
`;
}

function footer() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="90" viewBox="0 0 ${W} 90">
  <defs>
    <linearGradient id="e" x1="0" y1="0" x2="${W}" y2="0" gradientUnits="userSpaceOnUse" spreadMethod="reflect">
      <stop offset="0" stop-color="${C.purple}" stop-opacity="0"/><stop offset=".3" stop-color="${C.purple}"/>
      <stop offset=".5" stop-color="${C.cyan}"/><stop offset=".7" stop-color="${C.purple}"/><stop offset="1" stop-color="${C.purple}" stop-opacity="0"/>
    </linearGradient>
    <filter id="z" x="-5%" y="-300%" width="110%" height="700%">
      <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="7" result="n">
        <animate attributeName="baseFrequency" values="0.03;0.05;0.035;0.03" dur="1.3s" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feGaussianBlur in="d" stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="d"/></feMerge>
    </filter>
  </defs>
  <rect x="40" y="28" width="${W - 80}" height="3" fill="url(#e)" filter="url(#z)"/>
  <text x="${W / 2}" y="68" text-anchor="middle" font-family='${MONO}' font-size="13" letter-spacing="4" fill="${C.dim}">‹ thanks for stopping by · <tspan fill="${C.cyan}">adarsh</tspan> ›</text>
</svg>
`;
}

for (const [file, label] of Object.entries(SECTIONS)) {
  fs.writeFileSync(path.join(out, `sec-${file}.svg`), title(label));
}
fs.writeFileSync(path.join(out, "footer.svg"), footer());
console.log("sections + footer written");
