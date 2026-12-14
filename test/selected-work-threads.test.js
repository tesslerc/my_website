const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const script = fs.readFileSync("script.js", "utf8");
const css = fs.readFileSync("styles.css", "utf8");

const projectCards = html.match(/<article class="project-card[\s\S]*?<\/article>/g) || [];
const threads = html.match(/<details class="project-thread"[\s\S]*?<\/details>/g) || [];
const gpcCard = projectCards.find((card) => card.includes("project-gpc"));
const kimodoCard = projectCards.find((card) => card.includes("project-kimodo"));

assert.equal(projectCards.length, 3, "selected work should retain three featured systems");
assert.equal(threads.length, 2, "MaskedMimic and GPC should expose their concrete research threads");
assert.equal((html.match(/<summary><span>Research path/g) || []).length, 2, "each research thread should have a clear disclosure control");
assert.doesNotMatch(html, /Trace the thread/, "thread controls should use direct interaction language");
assert.equal((html.match(/class="project-thread-node/g) || []).length, 5, "MaskedMimic and GPC should have three and two path nodes respectively");
assert.match(html, /MaskedMimic[\s\S]*MaskedManipulator/, "the motion-prior thread should connect MaskedMimic to MaskedManipulator");
assert.match(threads[0], /MaskedManipulator[\s\S]*href="#publication-metatron">Metatron/, "the motion-prior thread should continue to the local Metatron entry");
assert.ok(gpcCard, "GPC should retain a featured work card");
assert.ok(kimodoCard, "Kimodo should retain a featured work card");
assert.match(gpcCard, /href="#publication-gpc">GPC[\s\S]*href="#publication-robogpc">Robo-GPC/, "GPC should connect to its Robo-GPC extension through local publication links");
assert.match(gpcCard, /project-thread-path-pair/, "the GPC lineage should use a two-node layout");
assert.doesNotMatch(kimodoCard, /class="project-thread"/, "Kimodo should not expose a research path");
assert.match(script, /addEventListener\("toggle"/, "thread disclosures should coordinate through native details toggles");
assert.match(script, /card\.addEventListener\("click"/, "the threaded card should open from its surface");
assert.match(script, /event\.target\.closest\("a, button, video, summary, input, select, textarea"\)/, "card clicks should preserve native media and link controls while allowing thread-body collapse");
assert.doesNotMatch(script, /\.project-thread"\)\) return/, "thread-body clicks should remain available to collapse the card");
assert.match(script, /thread\.open = !thread\.open/, "card clicks should toggle the research path");
assert.match(css, /\.project-thread\s*\{[^}]*grid-column:\s*1 \/ -1/, "thread detail should span the featured card");
assert.match(css, /\.project-thread-node\s*\+\s*\.project-thread-node::before/, "thread nodes should read as a connected path");
assert.match(css, /\.project-thread-chevron/, "thread control should use a visible expansion chevron");
assert.match(css, /\.project-card:has\(\.project-thread\)\s*\{[^}]*cursor:\s*pointer/, "threaded cards and their expanded bodies should show a pointer");
assert.doesNotMatch(html, /class="project-signal"|class="project-status"/, "the video and description should occupy the full row");

console.log("selected work thread checks passed");
