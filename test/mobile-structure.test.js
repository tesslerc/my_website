const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");
const mobileCss = css.slice(css.indexOf("@media (max-width: 820px)"));

assert.match(html, /class="portrait-card reveal"/, "the hero should contain the family portrait");
assert.match(html, /class="open-source-note reveal"/, "the hero should contain the open-source note");
assert.match(mobileCss, /\.hero-copy\s*\{[^}]*display:\s*contents/, "the mobile grid should place links independently of the lede");
assert.match(mobileCss, /\.hero-lede\s*\{[^}]*grid-row:\s*2/, "the explanation should precede the family portrait");
const phoneCss = css.slice(css.indexOf("@media (max-width: 660px)"));
assert.match(phoneCss, /\.portrait-card\s*\{[^}]*grid-row:\s*3/, "the family photo should precede profile links");
assert.match(phoneCss, /\.profile-links\s*\{[^}]*grid-row:\s*4/, "profile links should come before ProtoMotions");
assert.match(phoneCss, /\.open-source-note\s*\{[^}]*grid-row:\s*5/, "ProtoMotions should conclude the introduction");
assert.match(phoneCss, /\.section-nav\s*\{[^}]*width:\s*100%/, "phone navigation should have its own row");
assert.match(phoneCss, /\.rail-foot\s*\{[^}]*display:\s*flex[^}]*align-items:\s*center/, "the animation should sit alongside the wordmark");
assert.doesNotMatch(mobileCss, /scroll-motion/, "mobile should avoid background motion");

assert.match(mobileCss, /\.project-content\s*\{[^}]*grid-area:\s*1 \/ 1/, "the explanation should come first");
assert.match(mobileCss, /\.project-video-frame, \.project-media > \.project-video\s*\{[^}]*grid-row:\s*2/, "all three videos should follow the explanation");
assert.match(mobileCss, /\.media-link, \.project-thread\s*\{[^}]*grid-row:\s*3/, "project links and research path controls should share a row");
assert.match(phoneCss, /\.publication-item\s*\{[^}]*grid-template-columns:\s*4rem minmax\(0, 1fr\)/, "each title should sit beside a compact thumbnail");
assert.match(mobileCss, /\.publication-copy\s*\{[^}]*display:\s*contents/, "mobile copy should participate in the compact grid");
assert.match(mobileCss, /\.publication-copy h3\s*\{[^}]*grid-column:\s*2/, "paper titles should sit beside their thumbnails");
assert.match(mobileCss, /\.publication-authors, \.publication-summary\s*\{[^}]*grid-column:\s*1 \/ -1/, "authors and summaries should use the full row");
assert.match(mobileCss, /\.publication-meta\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) auto minmax\(max-content, 1fr\)/, "center venues while reserving enough space for links");
assert.match(mobileCss, /\.publication-meta br\s*\{[^}]*display:\s*none/, "remove the desktop metadata line break");
assert.match(mobileCss, /\.publication-links\s*\{[^}]*margin-top:\s*0/, "align links with the venue");

console.log("mobile structure checks passed");
