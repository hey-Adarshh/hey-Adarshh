// picks a quote for today -> assets/quote.svg
const fs = require("fs");
const path = require("path");
const { C, MONO, SANS, esc, defs, frame } = require("./theme");

const root = path.join(__dirname, "..");
const quotes = JSON.parse(fs.readFileSync(path.join(root, "quotes.json"), "utf8"));

// use IST so the quote flips at midnight India time
const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
const dayNumber = Math.floor(now.getTime() / 86400000);
const quote = quotes[dayNumber % quotes.length];

function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if ((line + " " + word).trim().length > max) {
      lines.push(line.trim());
      line = word;
    } else {
      line += " " + word;
    }
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}

const W = 880;
const lines = wrap(quote.text, 66);
const LH = 28;
const top = 62;
const H = top + lines.length * LH + 52;

const text = lines
  .map((l, i) => `<text x="${W / 2}" y="${top + i * LH}" text-anchor="middle">${esc(l)}</text>`)
  .join("\n    ");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${defs("q")}</defs>
  ${frame(W, H, "q")}
  <text x="44" y="78" font-family='${SANS}' font-size="90" font-weight="800" fill="${C.purple}" opacity=".35" filter="url(#q-glow)">“</text>
  <text x="${W - 44}" y="${H - 6}" text-anchor="end" font-family='${SANS}' font-size="90" font-weight="800" fill="${C.cyan}" opacity=".25" filter="url(#q-glow)">”</text>
  <g font-family='${SANS}' font-size="19" font-style="italic" fill="${C.text}">
    ${text}
  </g>
  <text x="${W / 2}" y="${H - 26}" text-anchor="middle" font-family='${MONO}' font-size="14" font-weight="700" letter-spacing="3" fill="${C.green}">— ${esc(quote.author)}</text>
</svg>
`;

const out = path.join(root, "assets", "quote.svg");
const old = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : "";
if (old === svg) {
  console.log("quote unchanged");
} else {
  fs.writeFileSync(out, svg);
  console.log(`quote updated -> ${quote.author}`);
}
