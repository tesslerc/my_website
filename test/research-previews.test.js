const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const home = fs.readFileSync("index.html", "utf8");
const stories = [...home.matchAll(/class="story-link" href="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(stories, ["motion-inpainting.html", "motor-priors.html"]);
const pages = [home, ...stories.map(path => fs.readFileSync(path, "utf8"))];

for (const page of pages) {
  for (const [, asset] of page.matchAll(/(?:src|poster)="(assets\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(asset), "Missing media: " + asset);
  }
}
for (const story of pages.slice(1)) {
  assert.match(story, /href="index.html#work-/);
  const chapters = story.match(/<section class="story-chapter">[\s\S]*?<\/section>/g);
  assert.ok(chapters.length >= 2);
  for (const chapter of chapters) {
    assert.match(chapter, /<video [^>]*muted loop playsinline preload="none"/);
    assert.match(chapter, /<figcaption>[^<]+<\/figcaption>/);
  }
}

const script = fs.readFileSync("script.js", "utf8");
const citation = vm.runInNewContext("(" + script.match(/function paperCitation\(article\)[\s\S]*?\n  \}/)[0] + ")");
const papers = home.match(/<article class="publication-item reveal"[^>]*>[\s\S]*?<\/article>/g);
const keys = new Set();
for (const paper of papers) {
  assert.match(paper, /<div class="paper-preview" hidden>[\s\S]+<h4>[^<]+\?<\/h4>\s*<p>[^<]+<\/p>/);
  const [, title] = paper.match(/<h3>([^<]+)<\/h3>/);
  const [, authors] = paper.match(/class="publication-authors">(.*?)<\/p>/);
  const [, year, venue] = paper.match(/class="publication-meta">(\d+)<br \/><span>([^<]+)/);
  const url = paper.match(/href="([^"]+)"[^>]*>Paper</)?.[1];
  const selectors = {
    h3: { textContent: title },
    ".publication-authors": { textContent: authors.replace(/<[^>]+>/g, "") },
    ".publication-meta": {
      firstChild: { textContent: year },
      querySelector: selector => selector === "span" ? { textContent: venue } : { href: url },
    },
  };
  const result = citation({ querySelector: selector => selectors[selector] });
  assert.ok(result.includes(title) && result.includes(year) && result.includes("Chen Tessler"));
  assert.doesNotMatch(result, /undefined|\*/);
  if (url) assert.ok(result.includes(url));
  else assert.doesNotMatch(result, /url =/);
  keys.add(result.split(",")[0]);
}
assert.equal(keys.size, 28, "each publication should have a distinct citation key");
