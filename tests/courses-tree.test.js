// The Courses tree (content/courses/_tree.json) is generated from the subject
// maps, the written notes and the DSA syllabus by scripts/courses/build-tree.mjs.
// These tests keep it current and check the shape the Courses page relies on.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tree = JSON.parse(fs.readFileSync(path.join(root, "content/courses/_tree.json"), "utf8"));

test("the courses tree is current with its sources", () => {
  execFileSync(process.execPath, [path.join(root, "scripts/courses/build-tree.mjs"), "--check"], { stdio: "pipe" });
});

test("every subject map is in the tree, laid out, with chapters and lessons", () => {
  const files = fs.readdirSync(path.join(root, "content/nexus")).filter((f) => f.endsWith(".json") && !f.startsWith("_"));
  // Every subject map, plus Nexora Engineering (its modules, not a map; BLUEPRINT.md §5).
  assert.equal(tree.subjects.length, files.length + 1);
  assert.ok(tree.subjects.some((s) => s.id === "engineering"), "Nexora Engineering is a subject");
  for (const s of tree.subjects) {
    assert.ok(Array.isArray(s.at) && s.at.length === 2, `${s.id} has a position`);
    assert.ok(s.chapters.length > 0, `${s.id} has chapters`);
    for (const c of s.chapters) {
      assert.ok(Array.isArray(c.at), `${s.id}/${c.id} has a position`);
      for (const l of c.lessons) assert.match(l.href, /^\/courses\/[^/]+\/./, `${s.id}/${l.id} links to its Courses address`);
    }
  }
});

test("links join real boxes, point forward and carry no shortcut", () => {
  const ids = new Set(tree.subjects.map((s) => s.id));
  const check = (nodes, edges, where) => {
    const out = new Map([...nodes].map((n) => [n, []]));
    for (const [a, b] of edges) {
      assert.ok(nodes.has(a) && nodes.has(b), `${where}: ${a} → ${b} joins real boxes`);
      out.get(a).push(b);
    }
    // No cycles, and no edge a→c when a→…→c exists another way (transitive reduction).
    const reach = (from, to, skip) => {
      const seen = new Set();
      const stack = out.get(from).filter((x) => !(from === skip[0] && x === skip[1]));
      while (stack.length) {
        const n = stack.pop();
        if (n === to) return true;
        if (seen.has(n)) continue;
        seen.add(n);
        stack.push(...out.get(n));
      }
      return false;
    };
    for (const [a, b] of edges) {
      assert.ok(!reach(b, a, [null, null]), `${where}: ${a} → ${b} is not part of a cycle`);
      assert.ok(!reach(a, b, [a, b]), `${where}: ${a} → ${b} is not a shortcut`);
    }
  };
  check(ids, tree.links, "subjects");
  for (const s of tree.subjects) check(new Set(s.chapters.map((c) => c.id)), s.links, s.id);
});

test("written notes appear as written chapters in reading order", () => {
  for (const id of ["os", "dl", "dm"]) {
    const book = JSON.parse(fs.readFileSync(path.join(root, `src/gate/notes/${id}.json`), "utf8"));
    const s = tree.subjects.find((x) => x.id === id);
    const written = s.chapters.filter((c) => c.written).map((c) => c.id);
    assert.deepEqual(written, book.chapters.map((c) => c.id), `${id} keeps the book's chapter order`);
  }
});

test("GET /api/courses/tree serves the file with a cache tag", async () => {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const express = require("express");
  const { createCoursesRouter } = require("../src/routes/courses.js");
  const { freePort } = require("./helpers/free-port.js");
  const app = express();
  app.use(createCoursesRouter());
  const port = await freePort();
  const server = app.listen(port);
  try {
    const r = await fetch(`http://127.0.0.1:${port}/api/courses/tree`);
    assert.equal(r.status, 200);
    const body = await r.json();
    assert.equal(body.subjects.length, tree.subjects.length);
    // A subject with nothing written is served as coming soon, with no chapters (owner, 2026-12-18).
    for (const s of body.subjects) {
      if (s.id === "dsa" || s.written > 0) assert.ok(s.chapters.length > 0, `${s.id} keeps its chapters`);
      else assert.deepEqual([s.soon, s.chapters.length, s.lessons], [true, 0, 0], `${s.id} is coming soon`);
    }
    const again = await fetch(`http://127.0.0.1:${port}/api/courses/tree`, { headers: { "If-None-Match": r.headers.get("etag") } });
    assert.equal(again.status, 304);
  } finally {
    server.close();
  }
});

test("the map's subject links are only the reviewed prerequisites, and they form no cycle", () => {
  const pre = JSON.parse(fs.readFileSync(path.join(root, "content/courses/prereqs.json"), "utf8")).links;
  const ids = new Set(tree.subjects.map((s) => s.id));
  const allowed = new Set(pre.map(([a, b]) => `${a}>${b}`));
  for (const [a, b, why] of pre) {
    assert.ok(ids.has(a) && ids.has(b), `unknown subject in ${a} → ${b}`);
    assert.ok(typeof why === "string" && why.length > 10, `${a} → ${b} needs a reason`);
  }
  // Every drawn link is a reviewed prerequisite (transitive reduction may drop some, never add).
  for (const [a, b] of tree.links) assert.ok(allowed.has(`${a}>${b}`), `${a} → ${b} is not a reviewed prerequisite`);
  // No cycle.
  const next = new Map();
  for (const [a, b] of pre) next.set(a, [...(next.get(a) ?? []), b]);
  const state = new Map();
  const visit = (u) => {
    state.set(u, 1);
    for (const v of next.get(u) ?? []) {
      assert.notEqual(state.get(v), 1, `cycle through ${u} → ${v}`);
      if (!state.get(v)) visit(v);
    }
    state.set(u, 2);
  };
  for (const u of next.keys()) if (!state.get(u)) visit(u);
});

test("course tracks name real subjects, and GATE CSE covers the written GATE subjects", () => {
  const ids = new Set(tree.subjects.map((s) => s.id));
  assert.ok(Array.isArray(tree.tracks) && tree.tracks.length >= 2);
  for (const t of tree.tracks) {
    assert.ok(t.name && t.line, `${t.id} needs a name and a line`);
    for (const id of t.subjects) assert.ok(ids.has(id), `${t.id}: unknown subject ${id}`);
  }
  const cse = new Set(tree.tracks.find((t) => t.id === "gate-cse").subjects);
  for (const id of ["dl", "os", "dm", "dsa", "coa", "toc", "cd", "dbms", "cn", "algo"]) assert.ok(cse.has(id), `GATE CSE misses ${id}`);
});

test("Nexora Engineering: its modules in study order, its published lessons, coming soon until one is", () => {
  const s = tree.subjects.find((x) => x.id === "engineering");
  const curriculum = fs.readFileSync(path.join(root, "docs/engineering/CURRICULUM.md"), "utf8");
  const modules = [...curriculum.matchAll(/^## Module (\d+) — /gm)].map((m) => `module-${m[1]}`);
  assert.deepEqual(s.chapters.map((c) => c.id), modules);
  assert.equal(s.chapters[0].id, "module-15", "Start from zero is studied first");
  for (const c of s.chapters) for (const l of c.lessons) assert.match(l.href, /^\/courses\/engineering\/\d{2}-\d{2}-[a-z0-9-]+$/);
  assert.equal(s.soon === true, s.lessons === 0);
});

test("a book that teaches every concept of its map keeps its own chapter order, with no unwritten box left over", () => {
  const book = JSON.parse(fs.readFileSync(path.join(root, "src/gate/notes/toc.json"), "utf8"));
  const s = tree.subjects.find((x) => x.id === "toc");
  assert.deepEqual(s.chapters.map((c) => c.id), book.chapters.map((c) => c.id));
  assert.ok(s.chapters.every((c) => c.written));
  assert.equal(s.lessons, Object.keys(book.lessons).length);
});
