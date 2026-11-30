#!/usr/bin/env node
// The public Weephole card of a repository, site or contract, read through the API. Free, no key, Node 18+.
//   node examples/card.mjs https://github.com/Uniswap/v4-core
//   node examples/card.mjs weephole.run
const API = (process.env.WEEPHOLE_URL ?? "https://weephole.run").replace(/\/+$/, "");
const input = process.argv[2];
if (!input) throw new Error("usage: node examples/card.mjs <GitHub repo, website or contract address>");

async function get(path) {
  const r = await fetch(`${API}${path}`);
  const body = await r.json();
  if (!r.ok) throw new Error(body.error?.message ?? `HTTP ${r.status}`);
  return body;
}

const { slug } = await get(`/v1/projects/lookup?input=${encodeURIComponent(input)}`);
if (!slug) {
  console.log(`${input} has no Weephole card yet. Scan it at ${API} first.`);
  process.exit(0);
}

const { card } = await get(`/v1/cards/${slug}`);
const o = card.overall;
const NAMES = { security: "Security", reality: "Reality", repoHistory: "Repo history", builder: "Builder check", holders: "Holders", siteHealth: "Site health" };
console.log(`${card.project}: ${o?.score == null ? o?.word ?? "IN REVIEW" : `Weephole score ${o.score}/100 ${o.word}`}`);
for (const p of o?.parts ?? []) console.log(`  ${NAMES[p.key] ?? p.key}: ${p.score} (${p.weight}% of the score)`);
if (o?.holdsBack?.length) console.log(`  What holds it back: ${o.holdsBack.join(" · ")}`);
console.log(`  ${card.coverage.read}, scanned ${card.scannedAt}`);
console.log(`  ${API}/card/${slug}`);
