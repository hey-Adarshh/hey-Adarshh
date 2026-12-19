// pixel art dev room -> assets/room.svg
// the monitor scrolls my latest commits + projects (refreshed by the daily job)
const fs = require("fs");
const path = require("path");
const { C, MONO, esc } = require("./theme");

const USER = "hey-Adarshh";
const OUT = path.join(__dirname, "..", "assets", "room.svg");
const W = 880;
const H = 440;

// edit these freely (projects come from projects.json)
const ABOUT = ["Full Stack Developer", "BE CSE, Chandigarh University"];
const SKILLS = [
  ["Frontend", "React, Next.js, Tailwind"],
  ["Backend", "Node.js, Express, PHP"],
  ["Database", "Mongo, Postgres, Supabase"],
  ["CMS", "Headless CMS"],
  ["Learning", "Cloud, Agentic AI"],
];
const PROJECTS = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "projects.json"), "utf8"));
const BOOKS = [
  ["JavaScript", "#f7df1e", 52], ["TypeScript", "#3178c6", 46], ["HTML", "#e34f26", 40],
  ["CSS", "#663399", 48], ["PHP", "#777bb4", 44], ["React", "#61dafb", 54], ["Node.js", "#5fa04e", 44],
  ["Express", "#c9d1ff", 38], ["MongoDB", "#47a248", 50], ["PostgreSQL", "#336791", 42],
];

// ---------- github data ----------
async function gh(url) {
  const headers = { "User-Agent": "profile-room", Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch("https://api.github.com" + url, { headers });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function getData() {
  const repos = (await gh(`/users/${USER}/repos?per_page=100&sort=pushed`)).filter((r) => !r.fork);
  const commits = [];
  for (const repo of repos.slice(0, 6)) {
    const list = await gh(`/repos/${USER}/${repo.name}/commits?per_page=20`).catch(() => []);
    for (const c of list) {
      const bot = (c.author && c.author.type === "Bot") || /\[bot\]/.test(c.commit.author.name);
      if (bot) continue;
      commits.push({ sha: c.sha.slice(0, 7), msg: c.commit.message.split("\n")[0], date: c.commit.author.date });
    }
  }
  commits.sort((a, b) => b.date.localeCompare(a.date));
  return { commits: commits.slice(0, 6) };
}

// ---------- pixel helpers ----------
const px = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

const FONT = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
};
function pixelText(word, x0, y0, s, gap, fill) {
  let out = "";
  [...word].forEach((ch, i) => {
    const g = FONT[ch];
    if (!g) return;
    g.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (v === "#") out += px(x0 + i * (5 * s + gap) + x * s, y0 + y * s, s, s, fill);
      }));
  });
  return out;
}

// ---------- scene pieces ----------
function wallAndFloor() {
  let s = px(0, 0, W, 360, "#16123d");
  for (let x = 0; x < W; x += 44) s += px(x, 0, 22, 356, "#1a1646");
  // led strip
  s += `<rect x="0" y="0" width="${W}" height="5" fill="url(#led)" filter="url(#glow)"/>`;
  s += `<rect x="0" y="5" width="${W}" height="60" fill="url(#ledfade)"/>`;
  // floor
  s += px(0, 356, W, 6, "#4a2f63") + px(0, 362, W, 78, "#2b1d3f");
  [384, 406, 428].forEach((y, i) => {
    s += px(0, y, W, 2, "#221632");
    for (let x = (i * 70) % 140; x < W; x += 140) s += px(x, y - 22, 2, 22, "#221632");
  });
  return s;
}

function windowScene() {
  let s = px(46, 62, 216, 174, "#2b2566");
  s += `<rect x="56" y="72" width="196" height="154" fill="url(#sky)"/>`;
  s += `<g clip-path="url(#glass)">`;
  // stars
  [[74, 88, 2.8], [120, 80, 3.4], [168, 96, 2.2], [96, 120, 4], [236, 128, 3]].forEach(([x, y, d]) => {
    s += `<rect x="${x}" y="${y}" width="2" height="2" fill="#fff"><animate attributeName="opacity" values="1;.2;1" dur="${d}s" repeatCount="indefinite"/></rect>`;
  });
  // moon
  s += px(212, 84, 14, 4, "#f1e9ff") + px(208, 88, 10, 12, "#f1e9ff") + px(212, 100, 14, 4, "#f1e9ff");
  // shooting star
  s += `<g opacity="0"><rect x="70" y="90" width="18" height="2" fill="#fff" transform="rotate(25 70 90)"/>
      <animate attributeName="opacity" values="0;0;1;0" keyTimes="0;.85;.9;1" dur="7s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 0;90 42" keyTimes="0;.85;.9;1" dur="7s" repeatCount="indefinite"/></g>`;
  // skyline
  const blds = [[56, 170, 28], [84, 150, 22], [106, 182, 30], [136, 140, 26], [162, 164, 24], [186, 128, 30], [216, 158, 36]];
  blds.forEach(([x, y, w], i) => {
    s += px(x, y, w, 226 - y, "#0a0920");
    for (let wy = y + 6; wy < 218; wy += 10)
      for (let wx = x + 4; wx < x + w - 4; wx += 8) {
        const k = (wx * 7 + wy * 3 + i) % 11;
        if (k < 3) {
          const col = k === 0 ? C.cyan : C.yellow;
          const anim = k === 1 ? `<animate attributeName="opacity" values="1;1;.15;1" dur="${4 + (wx % 5)}s" repeatCount="indefinite"/>` : "";
          s += `<rect x="${wx}" y="${wy}" width="3" height="4" fill="${col}" opacity=".85">${anim}</rect>`;
        }
      }
  });
  s += `</g>`;
  // mullions + sill
  s += px(152, 72, 4, 154, "#2b2566") + px(56, 146, 196, 4, "#2b2566");
  s += px(38, 236, 232, 8, "#5b3a6b") + px(38, 244, 232, 3, "#3d2752");
  return s;
}

function sign() {
  const s = 6, gap = 6, word = "ADARSH";
  const w = word.length * 5 * s + (word.length - 1) * gap;
  const x0 = W / 2 - w / 2;
  let out = px(344, 5, 3, 24, C.line) + px(533, 5, 3, 24, C.line);
  out += `<rect x="${x0 - 22}" y="28" width="${w + 44}" height="68" rx="6" fill="#0b0924" stroke="${C.line}" stroke-width="2"/>`;
  out += `<g filter="url(#neon)">${pixelText(word, x0, 41, s, gap, C.cyan)}
    <animate attributeName="opacity" values="1;1;.35;1;1;.75;1" keyTimes="0;.6;.62;.64;.85;.87;1" dur="6s" repeatCount="indefinite"/></g>`;
  return out;
}

function clock() {
  const cx = 620, cy = 66;
  return `<circle cx="${cx}" cy="${cy}" r="26" fill="#f1e9ff" stroke="${C.purple}" stroke-width="5"/>
    ${[0, 90, 180, 270].map((a) => `<rect x="${cx - 1.5}" y="${cy - 22}" width="3" height="5" fill="#2b2566" transform="rotate(${a} ${cx} ${cy})"/>`).join("")}
    <rect x="${cx - 2}" y="${cy - 12}" width="4" height="12" fill="#1a1646"><animateTransform attributeName="transform" type="rotate" values="0 ${cx} ${cy};360 ${cx} ${cy}" dur="720s" repeatCount="indefinite"/></rect>
    <rect x="${cx - 1.5}" y="${cy - 19}" width="3" height="19" fill="#1a1646"><animateTransform attributeName="transform" type="rotate" values="0 ${cx} ${cy};360 ${cx} ${cy}" dur="60s" repeatCount="indefinite"/></rect>
    ${px(cx - 3, cy - 3, 6, 6, C.purple)}`;
}

function shelves() {
  let s = px(646, 172, 196, 8, "#5b3a6b") + px(656, 180, 6, 10, "#3d2752") + px(826, 180, 6, 10, "#3d2752");
  let x = 660;
  BOOKS.forEach(([, col, h]) => {
    s += px(x, 172 - h, 15, h, col) + px(x, 172 - h + 6, 15, 3, "rgba(255,255,255,.35)") + px(x, 166, 15, 2, "rgba(0,0,0,.25)");
    x += 17;
  });
  s += px(646, 262, 196, 8, "#5b3a6b") + px(656, 270, 6, 10, "#3d2752") + px(826, 270, 6, 10, "#3d2752");
  // rubber duck
  s += px(664, 248, 22, 14, "#ffd23f") + px(678, 238, 12, 12, "#ffd23f") + px(690, 243, 6, 4, "#ff8c1a") + px(683, 241, 2, 2, "#1a1646");
  // mini server
  s += px(716, 222, 46, 40, "#23204a") + px(716, 222, 46, 3, C.line);
  [232, 244].forEach((y, i) => {
    s += px(722, y, 34, 6, "#151236");
    s += `<rect x="748" y="${y + 1}" width="4" height="4" fill="${C.green}"><animate attributeName="opacity" values="1;.2;1;1" dur="${1.1 + i * .7}s" repeatCount="indefinite"/></rect>`;
    s += `<rect x="742" y="${y + 1}" width="4" height="4" fill="${C.cyan}"><animate attributeName="opacity" values=".2;1;.2" dur="${1.7 + i * .5}s" repeatCount="indefinite"/></rect>`;
  });
  // small cactus
  s += px(790, 246, 24, 16, "#b0603f") + px(788, 242, 28, 6, "#c46f4a") + px(798, 218, 8, 24, "#2ea84f") + px(792, 226, 6, 4, "#2ea84f") + px(792, 222, 4, 6, "#2ea84f") + px(806, 230, 6, 4, "#2ea84f") + px(810, 224, 4, 8, "#2ea84f");
  return s;
}

function desk() {
  let s = "";
  // lamp + light cone
  s += `<polygon points="300,194 334,194 372,278 262,278" fill="${C.yellow}" opacity=".07"/>`;
  s += px(310, 270, 28, 8, "#2b2566") + px(321, 196, 5, 74, "#2b2566");
  s += `<polygon points="300,196 346,196 336,176 310,176" fill="${C.yellow}" filter="url(#glow)"/>`;
  // monitor
  s += `<rect x="352" y="116" width="252" height="152" rx="4" fill="#23204a"/>`;
  s += px(362, 126, 232, 128, "#070b1f");
  s += px(470, 268, 16, 8, "#23204a") + px(450, 274, 56, 4, "#2b2566");
  s += `<rect x="588" y="258" width="4" height="4" fill="${C.green}"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></rect>`;
  // desk
  s += px(290, 278, 360, 12, "#6b4a8a") + px(290, 290, 360, 4, "#4a2f63");
  s += px(304, 294, 12, 66, "#3d2752") + px(624, 294, 12, 66, "#3d2752");
  s += px(540, 294, 84, 30, "#4a2f63") + px(572, 306, 20, 4, "#2b1d3f");
  // keyboard + mouse
  s += px(372, 272, 72, 6, "#2f2b5e") + px(376, 273, 64, 1, "#4b4690") + px(520, 273, 12, 5, "#2f2b5e");
  // mug + steam
  s += px(612, 256, 18, 22, "#e8e0ff") + px(630, 261, 6, 3, "#e8e0ff") + px(633, 261, 3, 10, "#e8e0ff") + px(630, 268, 6, 3, "#e8e0ff") + px(612, 262, 18, 3, C.purple);
  [[616, 0], [624, 1.2]].forEach(([x, d]) => {
    s += `<g opacity="0">${px(x, 240, 2, 6, "#c9d1ff")}${px(x + 2, 234, 2, 6, "#c9d1ff")}
      <animate attributeName="opacity" values="0;.7;0" dur="2.4s" begin="${d}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 6;0 -10" dur="2.4s" begin="${d}s" repeatCount="indefinite"/></g>`;
  });
  return s;
}

function chairRugPlantCat() {
  let s = "";
  // rug
  s += px(400, 392, 250, 18, "#3b2a8c") + px(400, 398, 250, 3, C.purple) + px(400, 404, 250, 2, "#5b44d6");
  // chair (from behind)
  s += `<rect x="452" y="300" width="64" height="50" rx="6" fill="#1f1c45" stroke="${C.line}" stroke-width="2"/>`;
  s += px(480, 350, 8, 18, "#1f1c45") + px(456, 368, 56, 5, "#1f1c45") + px(456, 373, 6, 6, "#0b0924") + px(506, 373, 6, 6, "#0b0924");
  // plant
  let leaves = "";
  [[96, 262, 14, 26], [80, 278, 18, 10], [112, 270, 20, 10], [70, 296, 22, 10], [116, 290, 22, 10], [100, 244, 8, 22], [86, 300, 12, 14]].forEach(([x, y, w, h], i) => {
    leaves += px(x, y, w, h, i % 2 ? "#3ecf6a" : "#2ea84f");
  });
  s += `<g>${leaves}<animateTransform attributeName="transform" type="rotate" values="-2 104 320;2 104 320;-2 104 320" dur="5s" repeatCount="indefinite"/></g>`;
  s += px(102, 262, 4, 58, "#2ea84f");
  s += px(80, 314, 48, 8, "#c46f4a") + px(84, 322, 40, 38, "#b0603f") + px(84, 330, 40, 3, "#9a4f33");
  // cat (sleeping)
  s += `<g>`;
  s += px(732, 336, 60, 22, "#f0a35e") + px(780, 324, 26, 24, "#f0a35e") + px(782, 318, 7, 7, "#f0a35e") + px(797, 318, 7, 7, "#f0a35e");
  s += px(786, 334, 6, 2, "#5a3218") + px(796, 334, 6, 2, "#5a3218") + px(740, 344, 40, 3, "#d9894a") + px(744, 352, 10, 6, "#d9894a");
  s += `<g>${px(708, 350, 26, 6, "#f0a35e")}<animateTransform attributeName="transform" type="rotate" values="0 734 353;-14 734 353;0 734 353" dur="3s" repeatCount="indefinite"/></g>`;
  ["z", "Z"].forEach((t, i) => {
    s += `<text x="${808 + i * 10}" y="${316 - i * 10}" font-family='${MONO}' font-size="${11 + i * 3}" font-weight="700" fill="${C.text}" opacity="0">${t}
      <animate attributeName="opacity" values="0;.9;0" dur="3s" begin="${i * 1.5}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;6 -14" dur="3s" begin="${i * 1.5}s" repeatCount="indefinite"/></text>`;
  });
  s += `</g>`;
  return s;
}

// ---------- monitor text ----------
function screenLines(data) {
  const MAX = 36;
  const cut = (t, n) => (t.length > n ? t.slice(0, n - 1) + "…" : t);
  // plain-English sections; third value = fixed x offset (px) so columns line up in any browser
  const heading = (t) => [["▸ ", C.green], [t, C.cyan]];
  const gap = [["", C.text]];
  const lines = [gap, heading("ABOUT ME"), gap];
  ABOUT.forEach((t, i) => lines.push([[t, i === 0 ? "#ffffff" : C.text]]));

  lines.push(gap, heading("SKILLS"));
  SKILLS.forEach(([k, v]) => lines.push([[k, C.violet], [v, C.text, 64]]));

  lines.push(gap, heading("PROJECTS"));
  PROJECTS.forEach((p) => {
    lines.push([[cut(p.name, MAX), "#ffffff"]]);
    lines.push([[cut(p.short, MAX - 2), C.dim, 10]]);
  });

  lines.push(gap, heading("LATEST COMMITS"));
  if (data && data.commits.length) {
    data.commits.slice(0, 4).forEach((c) => lines.push([[c.sha, C.yellow], [cut(c.msg, MAX - 8), C.text, 50]]));
  } else {
    lines.push([["Loading…", C.dim]]);
  }
  lines.push(gap);
  return lines;
}

function screen(data) {
  const lines = screenLines(data);
  const LH = 15;
  const x = 372, top = 144;
  const block = lines.length * LH;
  const render = (offset) =>
    lines
      .map((parts, i) => `<text x="${x}" y="${top + offset + i * LH}">${parts
        .map(([t, c, dx]) => `<tspan fill="${c}"${dx != null ? ` x="${x + dx}"` : ""}>${esc(t)}</tspan>`)
        .join("")}</text>`)
      .join("");
  return `<g clip-path="url(#scr)" font-family='${MONO}' font-size="11" xml:space="preserve" style="white-space:pre">
    <g>${render(0)}${render(block)}
      <animateTransform attributeName="transform" type="translate" values="0 0;0 -${block}" dur="${(lines.length * 1.4).toFixed(1)}s" repeatCount="indefinite"/></g>
  </g>
  <rect x="362" y="126" width="232" height="128" fill="url(#scan)" opacity=".5"/>`;
}

// ---------- assemble ----------
function build(data) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">
  <defs>
    <clipPath id="card"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16"/></clipPath>
    <clipPath id="glass"><rect x="56" y="72" width="196" height="154"/></clipPath>
    <clipPath id="scr"><rect x="362" y="126" width="232" height="128"/></clipPath>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0830"/><stop offset="1" stop-color="#2a1660"/></linearGradient>
    <linearGradient id="led" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.purple}"/><stop offset=".5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.purple}"/></linearGradient>
    <linearGradient id="ledfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.violet}" stop-opacity=".18"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></linearGradient>
    <linearGradient id="scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".08"/><stop offset=".5" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.purple}" stop-opacity=".08"/></linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.purple}"/><stop offset=".5" stop-color="${C.cyan}"/><stop offset="1" stop-color="${C.purple}"/></linearGradient>
    <filter id="glow" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <filter id="neon" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <g clip-path="url(#card)">
    ${wallAndFloor()}
    ${windowScene()}
    ${sign()}
    ${clock()}
    ${shelves()}
    ${desk()}
    ${screen(data)}
    ${chairRugPlantCat()}
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="none" stroke="url(#edge)" stroke-width="1.5" stroke-opacity=".8"/>
</svg>
`;
}

(async () => {
  let data = null;
  try {
    data = await getData();
  } catch (e) {
    console.log("github fetch failed:", e.message);
    if (fs.existsSync(OUT)) return console.log("keeping the existing room");
  }
  fs.writeFileSync(OUT, build(data));
  console.log("room updated", data ? `(${data.commits.length} commits, ${PROJECTS.length} projects)` : "(no data)");
})();
