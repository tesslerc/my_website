const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

const sizes = { label: 0.76, caption: 0.72, "body-small": 0.96, author: 0.875 };
for (const [token, minimum] of Object.entries(sizes)) {
  const size = css.match(new RegExp('--type-' + token + ':\\s*([\\d.]+)rem'));
  assert.ok(size && Number(size[1]) >= minimum, token + " should retain its readable minimum");
}

assert.match(html, /class="profile-affiliation">\s*<strong>Chen Tessler<\/strong>\s*<span>Senior Research Scientist at <strong class="profile-company">NVIDIA/, "lead with the researcher and affiliation");
assert.ok(html.indexOf('class="profile-affiliation"') < html.indexOf('id="hero-title"'), "the role should precede the research thesis");
assert.match(html, /class="profile-links reveal"[\s\S]*Scholar[\s\S]*LinkedIn [\s\S]*<\/nav>/, "professional links should form a dedicated row");
assert.match(css, /\.profile-link, \.media-link,[^{]+\{[^}]*var\(--type-label\)/, "profile and project links should use the readable label scale");
assert.match(css, /\.publication-group-heading p\s*\{[^}]*font-size:\s*var\(--type-body-small\)/, "group descriptions should read as supporting copy");
assert.match(css, /\.publication-authors\s*\{[^}]*font-size:\s*var\(--type-author\)/, "author lines should be legible");
assert.match(css, /\.publication-summary\s*\{[^}]*font-size:\s*var\(--type-body-small\)/, "summaries should be easy to scan");
assert.match(css, /\.publication-meta\s*\{[^}]*font:\s*400 var\(--type-label\)/, "desktop publication metadata should be legible");
assert.match(css, /\.publication-links a\s*\{[^}]*font:\s*500 var\(--type-label\)/, "desktop paper links should be readable");

console.log("typography scale checks passed");
