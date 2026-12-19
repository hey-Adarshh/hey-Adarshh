// builds the neofetch-style profile card (assets/card-dark.svg + card-light.svg)
// ascii art comes from assets/ascii.txt (see make-ascii.py), stats from the github api
const fs = require("fs");
const path = require("path");

const USER = "hey-Adarshh";
const root = path.join(__dirname, "..");
// rows of [text, colour] runs from make-ascii.py (colour null = use the card gradient)
const ascii = JSON.parse(fs.readFileSync(path.join(root, "assets", "ascii.json"), "utf8")).rows;
const runsToSvg = (runs) => runs.map(([t, c]) => (c ? `<tspan fill="${c}">${esc(t)}</tspan>` : esc(t))).join("");

const WIDTH = 58; // chars per info line
const FONT = 15;
const LH = 19; // line height
const CHAR = 8.25; // approx monospace char width at 15px
const TOP = 62;
const INFO_X = 30 + 48 * CHAR + 34;
const ASCII_FONT = 7.2; // ascii is denser than the info text so photos keep detail
const ASCII_LH = 7.2;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function gh(url) {
  const headers = { "User-Agent": "profile-card", Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch("https://api.github.com" + url, { headers });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function getStats() {
  const user = await gh(`/users/${USER}`);
  const repos = await gh(`/users/${USER}/repos?per_page=100`);
  let commits = "-";
  try {
    commits = (await gh(`/search/commits?q=author:${USER}`)).total_count;
  } catch (e) {
    console.log("commit count skipped:", e.message);
  }
  return {
    repos: user.public_repos,
    followers: user.followers,
    stars: repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    commits,
    created: new Date(user.created_at),
  };
}

function uptime(since) {
  const now = new Date();
  let y = now.getFullYear() - since.getFullYear();
  let m = now.getMonth() - since.getMonth();
  let d = now.getDate() - since.getDate();
  if (d < 0) {
    m -= 1;
    d += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  const part = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  return [y && part(y, "year"), part(m, "month"), part(d, "day")].filter(Boolean).join(", ");
}

// "Key: ........ value"
const row = (key, value) => {
  const dots = Math.max(2, WIDTH - key.length - String(value).length - 3);
  return `<tspan class="k">${esc(key)}</tspan>:<tspan class="d"> ${".".repeat(dots)} </tspan><tspan class="v">${esc(value)}</tspan>`;
};
// two short stats on one line
const half = (key, value, width) => {
  const dots = Math.max(2, width - key.length - String(value).length - 3);
  return `<tspan class="k">${esc(key)}</tspan>:<tspan class="d"> ${".".repeat(dots)} </tspan><tspan class="v">${esc(value)}</tspan>`;
};
const heading = (title) =>
  `<tspan class="h">${esc(title)}</tspan><tspan class="d"> ${"-".repeat(WIDTH - title.length - 1)}</tspan>`;

function infoLines(s) {
  return [
    `<tspan class="h">adarsh</tspan><tspan class="d">@</tspan><tspan class="h">github</tspan><tspan class="d"> ${"-".repeat(WIDTH - 14)}</tspan>`,
    row("Role", "Full Stack Developer"),
    row("Education", "BE CSE, Chandigarh University"),
    row("Uptime", s ? uptime(s.created) : "-"),
    row("Host", "github.com/hey-Adarshh"),
    row("IDE", "VS Code"),
    "",
    row("Languages.Programming", "JavaScript, TypeScript, PHP"),
    row("Languages.Markup", "HTML, CSS, Markdown"),
    row("Frontend", "React, Next.js, Tailwind"),
    row("Backend", "Node.js, Express, REST APIs"),
    row("Databases", "MongoDB, PostgreSQL, Supabase"),
    row("CMS", "Headless CMS, Theme & Plugin Dev"),
    row("DevOps", "Git, GitHub Actions, Vercel"),
    "",
    heading("- Currently"),
    row("Building", "AI Resume Builder"),
    row("Learning", "System Design, Cloud Architecture, Agentic AI"),
    "",
    heading("- GitHub Stats"),
    half("Repos", s ? s.repos : "-", 27) + "  " + half("Stars", s ? s.stars : "-", 28),
    half("Commits", s ? s.commits : "-", 27) + "  " + half("Followers", s ? s.followers : "-", 28),
  ];
}

const THEMES = {
  neon: {
    bg: "#0e0a2e", bar: "#151140", border: "url(#edge)", title: "#8b86b8",
    k: "#8f6bff", v: "#c9d1ff", d: "#2e2766", h: "#5ee7ff", prompt: "#2ee6a8",
    grad: ["#5ee7ff", "#7c5cff", "#2ee6a8"],
  },
};

function build(theme, stats) {
  const t = THEMES[theme];
  const info = infoLines(stats);
  const artTop = TOP - 6;
  const blockH = Math.max(ascii.length * ASCII_LH, info.length * LH);
  const promptY = TOP + blockH + 14;
  const height = promptY + 28;
  const width = Math.ceil(INFO_X + WIDTH * CHAR + 30);

  const art = ascii
    .map((line, i) =>
      `<text class="l a" x="30" y="${artTop + i * ASCII_LH}" style="animation-delay:${(i * 0.025).toFixed(3)}s">${runsToSvg(line)}</text>`)
    .join("\n    ");
  const lines = info
    .map((line, i) =>
      line ? `<text class="l" x="${INFO_X}" y="${TOP + i * LH}" style="animation-delay:${(0.35 + i * 0.07).toFixed(2)}s">${line}</text>` : "")
    .filter(Boolean)
    .join("\n    ");
  const promptDelay = (0.35 + info.length * 0.07 + 0.2).toFixed(2);
  const cursorX = 30 + "adarsh@github:~$ ".length * CHAR;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="g" gradientUnits="userSpaceOnUse" x1="30" y1="${TOP}" x2="${30 + 48 * CHAR}" y2="${artTop + ascii.length * ASCII_LH}">
      <stop offset="0" stop-color="${t.grad[0]}"/><stop offset=".55" stop-color="${t.grad[1]}"/><stop offset="1" stop-color="${t.grad[2]}"/>
    </linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#7c5cff"/><stop offset=".5" stop-color="#5ee7ff"/><stop offset="1" stop-color="#7c5cff"/>
    </linearGradient>
  </defs>
  <style>
    text { font-family: Consolas, Menlo, Monaco, "DejaVu Sans Mono", "Courier New", monospace; font-size: ${FONT}px; fill: ${t.v}; white-space: pre; }
    .a { fill: url(#g); font-size: ${ASCII_FONT}px; }
    .k { fill: ${t.k}; } .v { fill: ${t.v}; } .d { fill: ${t.d}; } .h { fill: ${t.h}; font-weight: 700; }
    .t { fill: ${t.title}; font-size: 13px; }
    .p { fill: ${t.prompt}; font-weight: 700; }
    .l { opacity: 0; animation: in .45s ease forwards; }
    .c { fill: ${t.v}; animation: blink 1s steps(1) infinite; }
    @keyframes in { to { opacity: 1; } }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
  </style>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${t.bg}"/>
  <path d="M1 17a16 16 0 0 1 16-16h${width - 34}a16 16 0 0 1 16 16v14h-${width - 2}z" fill="${t.bar}"/>
  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="none" stroke="${t.border}" stroke-width="1.5" stroke-opacity=".8"/>
  <circle cx="22" cy="16" r="6" fill="#ff5f56"/><circle cx="42" cy="16" r="6" fill="#ffbd2e"/><circle cx="62" cy="16" r="6" fill="#27c93f"/>
  <text class="t" x="${width / 2}" y="20" text-anchor="middle">adarsh@github: ~/profile</text>
  <g xml:space="preserve">
    ${art}
    ${lines}
    <text class="l" x="30" y="${promptY}" style="animation-delay:${promptDelay}s"><tspan class="p">adarsh@github:~$</tspan> </text>
  </g>
  <g class="l" style="animation-delay:${promptDelay}s"><rect class="c" x="${cursorX}" y="${promptY - 13}" width="9" height="17"/></g>
</svg>
`;
}

(async () => {
  let stats = null;
  try {
    stats = await getStats();
  } catch (e) {
    console.log("stats failed:", e.message);
    if (fs.existsSync(path.join(root, "assets", "card.svg"))) {
      console.log("keeping the existing card");
      return;
    }
  }
  fs.writeFileSync(path.join(root, "assets", "card.svg"), build("neon", stats));
  console.log("card updated", stats ? `(${stats.repos} repos, ${stats.commits} commits)` : "(no stats)");
})();
