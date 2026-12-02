#!/usr/bin/env node
/*
 * Validate the Nexus subject files (content/nexus/*.json, every file found):
 * no dangling requires (same- or cross-subject), no cycles anywhere in the
 * web, sane zone/node counts, a domain on every subject, and every PYQ
 * topic / id present in the GATE bank.
 *
 *   node scripts/validate-nexus.js        exit 1 on any problem
 */
const { readOutlines, validateOutlines } = require("../src/nexus/subjects");
const { NEXUS_NODES } = require("../src/nexus/dsa-nodes");
const { loadGateBank } = require("../src/routes/gate");

const docs = readOutlines();
const errors = validateOutlines(docs, NEXUS_NODES, { bank: loadGateBank(), strict: true });
// The DSA nodes' summaries and topics live in content/nexus/_dsa-content.json.
for (const id of require("../src/nexus/subjects").dsaContentGaps(NEXUS_NODES)) errors.push(`_dsa-content.json: ${id} needs a summary and at least 3 topics`);
let nodes = 0;
for (const d of docs) {
  if (d.engine) {
    console.log(`${d.id.padEnd(24)} engine "${d.engine}" (${d.engine === "dsa" ? NEXUS_NODES.length : 0} nodes from code)`);
    nodes += d.engine === "dsa" ? NEXUS_NODES.length : 0;
    continue;
  }
  const cross = d.nodes.reduce((n, x) => n + (x.requires || []).filter((r) => r.includes(":")).length, 0);
  nodes += d.nodes.length;
  console.log(`${d.id.padEnd(24)} ${String(d.nodes.length).padStart(3)} nodes  ${d.zones.length} zones  ${String(cross).padStart(2)} cross links  [${d.domain}]`);
}
// The official GATE syllabi: a classified subject must teach every item of its section.
const coverage = require("../src/nexus/subjects").syllabusCoverage(docs);
const done = coverage.filter((r) => !r.pending);
for (const r of done) if (r.missing.length) errors.push(`syllabus ${r.exam} ${r.section}: no node teaches ${r.missing.join(", ")}`);
console.log(`\nGATE syllabus: ${done.length} of ${coverage.length} sections classified (${done.map((r) => `${r.exam}/${r.section}`).join(", ") || "none"}).`);
if (errors.length) {
  console.error(`\n${errors.length} problem(s):\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log(`\nOK: ${docs.length} subjects, ${nodes} nodes.`);
