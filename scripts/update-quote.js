// picks a quote for today and writes it into README.md between the QUOTE markers
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const readmePath = path.join(root, "README.md");
const quotes = JSON.parse(fs.readFileSync(path.join(root, "quotes.json"), "utf8"));

// use IST so the quote flips at midnight India time
const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
const dayNumber = Math.floor(now.getTime() / 86400000);
const quote = quotes[dayNumber % quotes.length];

const block = [
  "<!--QUOTE:START-->",
  `> *"${quote.text}"*`,
  ">",
  `> — **${quote.author}**`,
  "<!--QUOTE:END-->",
].join("\n");

const readme = fs.readFileSync(readmePath, "utf8");
const updated = readme.replace(/<!--QUOTE:START-->[\s\S]*?<!--QUOTE:END-->/, block);

if (updated === readme) {
  console.log("quote unchanged");
} else {
  fs.writeFileSync(readmePath, updated);
  console.log(`quote updated -> ${quote.author}`);
}
