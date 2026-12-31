// builds assets/stats.svg (replaces the github-readme-stats card, which went down)
const fs = require("fs");
const path = require("path");
const { C, MONO, esc, defs, frame } = require("./theme");

const USER = "hey-Adarshh";
const out = path.join(__dirname, "..", "assets", "stats.svg");

async function getStats() {
  const headers = { "User-Agent": "profile-stats", "Content-Type": "application/json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const query = `query {
    user(login: "${USER}") {
      followers { totalCount }
      repositories(ownerAffiliations: OWNER, privacy: PUBLIC, first: 100) {
        totalCount
        nodes { stargazerCount }
      }
      contributionsCollection {
        totalCommitContributions
        restrictedContributionsCount
        totalPullRequestContributions
      }
    }
  }`;
  const res = await fetch("https://api.github.com/graphql", { method: "POST", headers, body: JSON.stringify({ query }) });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(JSON.stringify(json.errors || res.status));
  const u = json.data.user;
  const c = u.contributionsCollection;
  return [
    ["Commits (last year)", c.totalCommitContributions + c.restrictedContributionsCount],
    ["Pull Requests", c.totalPullRequestContributions],
    ["Public Repos", u.repositories.totalCount],
    ["Stars Earned", u.repositories.nodes.reduce((s, r) => s + r.stargazerCount, 0)],
  ];
}

function build(rows) {
  const W = 495;
  const H = 165;
  const lines = rows
    .map(([k, v], i) => {
      const y = 76 + i * 23;
      return `<text x="32" y="${y}" fill="${C.violet}">${esc(k)}</text>
    <line x1="${32 + k.length * 8.3 + 10}" y1="${y - 4}" x2="${W - 48 - String(v).length * 8.3}" y2="${y - 4}" stroke="${C.line}" stroke-dasharray="2 4"/>
    <text x="${W - 32}" y="${y}" text-anchor="end" fill="${C.text}" font-weight="700">${esc(v)}</text>`;
    })
    .join("\n    ");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${defs("s")}</defs>
  ${frame(W, H, "s")}
  <text x="32" y="40" font-family='${MONO}' font-size="17" font-weight="700" fill="${C.cyan}" filter="url(#s-glow)">Adarsh's GitHub Stats</text>
  <g font-family='${MONO}' font-size="14">
    ${lines}
  </g>
</svg>
`;
}

(async () => {
  try {
    const rows = await getStats();
    fs.writeFileSync(out, build(rows));
    console.log("stats updated", rows.map((r) => r.join(": ")).join(", "));
  } catch (e) {
    console.log("stats failed:", e.message, fs.existsSync(out) ? "(keeping the old card)" : "");
  }
})();
