// project cards (2x2) -> assets/projects.svg, driven by projects.json
const fs = require("fs");
const path = require("path");
const { C, MONO, SANS, esc } = require("./theme");

const root = path.join(__dirname, "..");
const projects = JSON.parse(fs.readFileSync(path.join(root, "projects.json"), "utf8"));

const W = 880;
const TW = 430; // tile width
const TH = 216; // tile height
const GAP = 20;

const STATUS = {
  live: { label: "LIVE", color: C.green },
  building: { label: "BUILDING", color: C.cyan },
  next: { label: "UP NEXT", color: C.yellow },
  planned: { label: "PLANNED", color: C.violet },
};

function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if ((line + " " + word).trim().length > max) {
      lines.push(line.trim());
      line = word;
    } else line += " " + word;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

function tile(p, i) {
  const x = (i % 2) * (TW + GAP);
  const y = Math.floor(i / 2) * (TH + GAP);
  // badge only once something is real: building or live
  const st = STATUS[p.status];
  const showPill = p.status === "building" || p.status === "live";
  const pillW = st ? st.label.length * 8 + 22 : 0;
  const pulse = p.status === "building"
    ? `<animate attributeName="opacity" values="1;.45;1" dur="2s" repeatCount="indefinite"/>` : "";

  let s = `<g transform="translate(${x} ${y})">
    <rect x="1" y="1" width="${TW - 2}" height="${TH - 2}" rx="14" fill="${C.bg}" stroke="url(#edge)" stroke-width="1.5" stroke-opacity=".75"/>
    <text x="22" y="40" font-family='${MONO}' font-size="13" fill="${C.dim}">${String(i + 1).padStart(2, "0")}</text>
    <text x="50" y="40" font-family='${SANS}' font-size="19" font-weight="800" fill="url(#title)">${esc(p.name)}</text>
    ${showPill ? `<g>${pulse}
      <rect x="${TW - pillW - 18}" y="22" width="${pillW}" height="24" rx="12" fill="${st.color}" fill-opacity=".12" stroke="${st.color}" stroke-opacity=".7"/>
      <text x="${TW - 18 - pillW / 2}" y="38.5" text-anchor="middle" font-family='${MONO}' font-size="11" font-weight="700" letter-spacing="1.5" fill="${st.color}">${st.label}</text>
    </g>` : ""}`;

  wrap(p.pitch, 62).slice(0, 2).forEach((l, k) => {
    s += `<text x="22" y="${70 + k * 18}" font-family='${SANS}' font-size="13" fill="${C.text}">${esc(l)}</text>`;
  });
  p.features.slice(0, 3).forEach((f, k) => {
    s += `<text x="22" y="${122 + k * 20}" font-family='${SANS}' font-size="12.5" fill="#aab0e0"><tspan fill="${C.green}">▸ </tspan>${esc(f)}</text>`;
  });

  let cx = 22;
  p.tech.forEach((t) => {
    const w = t.length * 6.7 + 18;
    s += `<rect x="${cx}" y="${TH - 40}" width="${w}" height="22" rx="6" fill="${C.bg2}" stroke="${C.line}"/>
      <text x="${cx + w / 2}" y="${TH - 25}" text-anchor="middle" font-family='${MONO}' font-size="11" fill="${C.cyan}">${esc(t)}</text>`;
    cx += w + 8;
  });

  return s + `</g>`;
}

const rows = Math.ceil(projects.length / 2);
const H = rows * TH + (rows - 1) * GAP;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.purple}"/><stop offset=".5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.purple}"/>
    </linearGradient>
    <linearGradient id="title" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.violet}"/>
    </linearGradient>
  </defs>
  ${projects.map(tile).join("\n  ")}
</svg>
`;

fs.writeFileSync(path.join(root, "assets", "projects.svg"), svg);
console.log(`projects card updated (${projects.length} projects)`);
