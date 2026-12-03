/*
 * Notes in other languages, and lecture scripts (docs/lecture/DESIGN.md).
 *
 *   content/gate-notes/<subject>/_i18n/<lang>/<NN-chapter>/<NN-lesson>.md   translated lesson
 *   content/gate-notes/<subject>/_i18n/<lang>/viz/<scene>.json              translated scene text
 *   content/gate-notes/<subject>/_lecture/<lang>/<lesson-id>.json           lecture script
 *
 * A translation must keep the English lesson's skeleton exactly ("parity"):
 * the same blocks with the same ids and attributes, the same headings, the
 * same formulas, code and link targets, in the same order. Its headings take
 * the English ids. Built into src/gate/notes/_i18n.<subject>.<lang>.json.
 */
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const LANGS = ["en", "hinglish", "hi"]; // en: lectures only (the lesson itself is the English)
const TRANSLATED = new Set(["hinglish", "hi"]);
const TEXT_ATTRS = new Set(["title", "caption", "term", "why", "label", "name"]); // attribute values that are reading text
const MAX_PART = 700;

const sha1 = (text) => crypto.createHash("sha1").update(text).digest("hex");
const isStr = (v, max) => typeof v === "string" && v.trim().length > 0 && v.length <= max;

/** Everything in a compiled lesson body that a translation must not change, in order. */
function skeleton(body) {
  const out = [];
  out.formulas = [];
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    switch (n.t) {
      case "block": {
        const attrs = Object.fromEntries(Object.entries(n.attrs || {}).filter(([k]) => !TEXT_ATTRS.has(k)).sort(([a], [b]) => a.localeCompare(b)));
        out.push(`block ${n.name} #${n.id || ""} ${JSON.stringify(attrs)}`);
        break;
      }
      case "h":
        out.push(`heading ${n.d}`);
        break;
      case "im":
        // Inline formulas may move within a paragraph (Hindi word order), so
        // only their place in the block is kept here; values are compared as a set.
        out.push("formula");
        out.formulas.push(n.v);
        break;
      case "pre":
        out.push(`code block ${n.v}`);
        break;
      case "a":
        out.push("link"); // targets are compared before the main build resolves them
        break;
      case "table":
      case "ol":
      case "ul":
        out.push(n.t);
        break;
      default:
    }
    if (n.c) walk(n.c);
  };
  walk(body);
  return out;
}

/** The id of every heading and block in document order, with the h2 section each sits in. */
function lessonOrder(body) {
  const order = [];
  let section = null;
  const walk = (n) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (!n || typeof n !== "object") return;
    if (n.t === "h") {
      if (n.d === 2) section = n.id;
      order.push({ id: n.id, kind: "heading", level: n.d, section });
    } else if (n.t === "block" && n.id) {
      order.push({ id: n.id, kind: "block", name: n.name, spec: n.attrs?.spec, section });
    }
    if (n.c) walk(n.c);
  };
  walk(body);
  return order;
}

function sceneText(file, raw, spec, report) {
  let v;
  try {
    v = JSON.parse(raw);
  } catch (e) {
    report.error(file, 1, `not valid JSON: ${e.message}`);
    return null;
  }
  const bad = (msg) => (report.error(file, 1, msg), null);
  if (!v || typeof v !== "object" || Array.isArray(v)) return bad('a scene translation is { "title", "intro", "captions": [...] }');
  for (const k of Object.keys(v)) if (!["title", "intro", "captions"].includes(k)) return bad(`unknown field "${k}" (title, intro, captions)`);
  if (!isStr(v.title, 200)) return bad("title is required");
  if (v.intro !== undefined && typeof v.intro !== "string") return bad("intro must be text");
  const steps = (spec.steps || []).length;
  if (!Array.isArray(v.captions) || v.captions.length !== steps || !v.captions.every((c) => isStr(c, 1200)))
    return bad(`captions must be ${steps} non-empty texts, one per step of the English scene (found ${Array.isArray(v.captions) ? v.captions.length : "none"})`);
  return { title: v.title, ...(v.intro ? { intro: v.intro } : {}), captions: v.captions };
}

/**
 * Hindi is written in Devanagari: technical words may stay in Roman letters
 * (process, queue, quantum), but a paragraph that is mostly Roman is Hinglish.
 */
function hindiScript(text, file, report, label = "paragraph") {
  const paras = text.split(/\n\s*\n/);
  let bad = 0;
  let first = null;
  for (const p of paras) {
    const deva = (p.match(/[\u0900-\u097F]/g) || []).length;
    const latin = (p.match(/[A-Za-z]/g) || []).length;
    if (deva + latin < 40) continue;
    if (deva < latin * 0.5) {
      bad++;
      first ??= p.trim().slice(0, 80);
    }
  }
  if (bad) report.error(file, 1, `${bad} ${label}${bad === 1 ? " is" : "s are"} not in Hindi script (for example "${first}…"): write Hindi in Devanagari; only technical terms stay in Roman letters`);
}

function checkLecture(file, raw, lang, lesson, scenes, report) {
  let v;
  try {
    v = JSON.parse(raw);
  } catch (e) {
    report.error(file, 1, `not valid JSON: ${e.message}`);
    return null;
  }
  const err = (msg, i) => report.error(file, i === undefined ? 1 : lineOfPart(raw, i), msg);
  if (!v || typeof v !== "object" || v.version !== 1 || v.lesson !== lesson.fm.id || v.lang !== lang || !Array.isArray(v.parts) || !v.parts.length) {
    err(`a lecture is { "version": 1, "lesson": "${lesson.fm.id}", "lang": "${lang}", "parts": [...] }`);
    return null;
  }
  const order = lessonOrder(lesson.body);
  const pos = new Map(order.map((o, i) => [o.id, i]));
  const byId = new Map(order.map((o) => [o.id, o]));
  let last = -1;
  const lastStep = new Map(); // viz block id → last step taught
  const taughtSections = new Set();
  let ok = true;
  v.parts.forEach((p, i) => {
    const where = `part ${i + 1}`;
    if (!p || typeof p !== "object") return (ok = false), err(`${where}: must be an object`, i);
    for (const k of Object.keys(p)) if (!["at", "say", "speak", "step", "spot", "quote"].includes(k)) (ok = false), err(`${where}: unknown field "${k}"`, i);
    if (!isStr(p.say, MAX_PART)) (ok = false), err(`${where}: say must be text of at most ${MAX_PART} characters`, i);
    if (p.speak !== undefined && !isStr(p.speak, MAX_PART * 1.5)) (ok = false), err(`${where}: speak must be text`, i);
    if (p.quote !== undefined && !isStr(p.quote, 300)) (ok = false), err(`${where}: quote must be short text`, i);
    const o = byId.get(p.at);
    if (!o) return (ok = false), err(`${where}: "${p.at}" is not a heading or block of ${lesson.fm.id}`, i);
    if (pos.get(p.at) < last) (ok = false), err(`${where}: goes back in the lesson (to "${p.at}")`, i);
    last = Math.max(last, pos.get(p.at));
    if (o.section) taughtSections.add(o.section);
    if (o.kind === "heading" && o.level === 2) taughtSections.add(o.id);
    const isViz = o.kind === "block" && o.name === "viz";
    if (!isViz) {
      if (p.step !== undefined || p.spot !== undefined) (ok = false), err(`${where}: step and spot belong to animation blocks only`, i);
      return;
    }
    const spec = scenes.get(o.spec);
    if (!spec) return;
    // A part without a step talks over the frame already on screen.
    if (p.step === undefined && lastStep.has(p.at)) return;
    // Frame 0 is the scene's intro; frame k shows step k (1 … n).
    const steps = (spec.steps || []).length;
    if (!Number.isInteger(p.step) || p.step < 0 || p.step > steps) return (ok = false), err(`${where}: step must be 0–${steps} for "${o.spec}"`, i);
    // The intro (frame 0) may be left to the lead-in: a scene starts at 0 or 1.
    const prev = lastStep.has(p.at) ? lastStep.get(p.at) : p.step === 1 ? 0 : -1;
    if (p.step < prev || p.step > prev + 1) (ok = false), err(`${where}: "${p.at}" must be taught step by step (after step ${prev} comes ${prev + 1}, found ${p.step})`, i);
    lastStep.set(p.at, Math.max(prev, p.step));
    if (p.spot !== undefined) {
      const ids = new Set((spec.elements || []).map((e) => e.id));
      if (!Array.isArray(p.spot) || !p.spot.every((s) => ids.has(s))) (ok = false), err(`${where}: spot must list element ids of "${o.spec}"`, i);
    }
  });
  for (const o of order) {
    if (o.kind === "heading" && o.level === 2 && !taughtSections.has(o.id)) (ok = false), err(`the section "${o.id}" is never taught`);
    if (o.kind === "block" && o.name === "viz") {
      const steps = (scenes.get(o.spec)?.steps || []).length;
      const got = lastStep.has(o.id) ? lastStep.get(o.id) : -1;
      if (got < steps) (ok = false), err(`the animation "${o.id}" is taught to step ${got} of ${steps}: teach every step`);
    }
  }
  if (lang === "hi") hindiScript(v.parts.map((p) => p.say).join("\n\n"), file, report, "part");
  return ok ? { version: 1, lesson: v.lesson, lang, parts: v.parts } : null;
}

function lineOfPart(raw, i) {
  let n = -1;
  const lines = raw.split("\n");
  for (let k = 0; k < lines.length; k++) if (/"at"\s*:/.test(lines[k]) && ++n === i) return k + 1;
  return 1;
}

/**
 * Translations and lectures of one subject. Returns Map(lang → document) for
 * every language that has anything. `tools` carries the compiler pieces of
 * scripts/build-gate-notes.js.
 */
function buildLocales(s, tools) {
  const { report, Compiler, splitFrontmatter, parse, parseYaml, katex, listDir } = tools;
  const docs = new Map();
  const doc = (lang) => {
    if (!docs.has(lang)) docs.set(lang, { version: 1, subject: s.id, lang, lessons: {}, viz: {}, lectures: {} });
    return docs.get(lang);
  };
  const byFile = new Map(s.lessons.map((l) => [path.relative(s.dir, l.file), l]));
  const byId = new Map(s.lessons.map((l) => [l.fm.id, l]));

  const i18nDir = path.join(s.dir, "_i18n");
  for (const langEnt of listDir(i18nDir)) {
    const lang = langEnt.name;
    const langDir = path.join(i18nDir, lang);
    if (!langEnt.isDirectory() || !TRANSLATED.has(lang)) {
      report.error(langDir, 1, `_i18n holds one folder per language: ${[...TRANSLATED].join(", ")}`);
      continue;
    }
    for (const ent of listDir(langDir)) {
      const dir = path.join(langDir, ent.name);
      if (ent.name === "viz" && ent.isDirectory()) {
        for (const f of listDir(dir)) {
          const file = path.join(dir, f.name);
          const name = f.name.replace(/\.json$/, "");
          const spec = s.viz.get(name);
          if (!spec || !f.name.endsWith(".json")) {
            report.error(file, 1, `no English scene "${name}" in ${s.id}/viz`);
            continue;
          }
          const t = sceneText(file, fs.readFileSync(file, "utf8"), spec, report);
          if (t && s.vizUsed.has(name)) doc(lang).viz[name] = t;
        }
        continue;
      }
      if (!ent.isDirectory()) {
        report.error(dir, 1, "expected NN-chapter/ folders and viz/");
        continue;
      }
      for (const f of listDir(dir)) {
        const file = path.join(dir, f.name);
        const english = byFile.get(path.join(ent.name, f.name));
        if (!english) {
          report.error(file, 1, `no English lesson ${s.id}/${ent.name}/${f.name} to translate`);
          continue;
        }
        const src = fs.readFileSync(file, "utf8");
        const split = splitFrontmatter(src);
        const fm = split && split.yaml !== null ? parseYaml(split.yaml).value : null;
        if (!fm || !isStr(fm.title, 200) || Object.keys(fm).some((k) => !["title", "source"].includes(k))) {
          report.error(file, 1, 'a translation starts with frontmatter holding only title: "…" and source: "<sha1 of the English file>"');
          continue;
        }
        const englishSrc = fs.readFileSync(english.file, "utf8");
        if (fm.source !== sha1(englishSrc)) report.warn(file, 1, `the English lesson changed since this translation (source hash differs): update it`);
        // Headings take the English ids in order; a written {#id} on a heading is dropped.
        split.body = split.body.replace(/^(#{2,6} .*?)\s*\{#[a-z0-9-]+\}\s*$/gm, "$1");
        if (lang === "hi") hindiScript(split.body.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$|```[\s\S]*?```|`[^`\n]*`|\([^)]*\)|:::[^\n]*|\{[^}\n]*\}/g, " "), file, report);
        const c = new Compiler({ file, src: split.body, report, katex, headingIds: english.c.allHeadingIds });
        let tree;
        try {
          tree = parse(split.body);
        } catch (e) {
          report.error(file, 1, `cannot parse Markdown: ${e.message}`);
          continue;
        }
        const body = c.blocksOf(tree.children);
        const a = skeleton(english.body);
        const b = skeleton(body);
        const n = Math.max(a.length, b.length);
        let bad = false;
        for (let k = 0; k < n; k++) {
          if (a[k] !== b[k]) {
            report.error(file, 1, `differs from the English lesson at item ${k + 1}: English has ${a[k] === undefined ? "nothing more" : `"${a[k].slice(0, 120)}"`}, this has ${b[k] === undefined ? "nothing more" : `"${b[k].slice(0, 120)}"`} (keep every block, formula, code block, link and heading as in English)`);
            bad = true;
            break;
          }
        }
        const fa = [...a.formulas].sort().join("\n");
        const fb = [...b.formulas].sort().join("\n");
        if (!bad && fa !== fb) {
          const miss = a.formulas.find((f) => !b.formulas.includes(f)) ?? b.formulas.find((f) => !a.formulas.includes(f));
          report.error(file, 1, `the formulas differ from the English lesson (for example "${String(miss).slice(0, 80)}"): keep every formula as in English`);
          bad = true;
        }
        const enRaw = english.c.links.map((x) => x.href).join("\n");
        if (!bad && c.links.map((x) => x.href).join("\n") !== enRaw) {
          report.error(file, 1, "link targets differ from the English lesson: keep every link target as it is");
          bad = true;
        }
        if (c.allHeadingIds.length !== english.c.allHeadingIds.length) bad = true;
        if (bad) continue;
        // Links point where the English ones point (resolved by the main build).
        const enLinks = english.c.links.map((x) => x.node.href);
        c.links.forEach((x, k) => (x.node.href = enLinks[k]));
        doc(lang).lessons[english.fm.id] = {
          title: fm.title,
          outline: c.headings,
          blocks: c.blocks.map((b) => ({ id: b.id, name: b.name, depth: b.depth, ...(b.title ? { title: b.title } : {}) })),
          body,
          ...(fm.source !== sha1(englishSrc) ? { stale: true } : {}),
        };
      }
    }
  }

  const lectureDir = path.join(s.dir, "_lecture");
  for (const langEnt of listDir(lectureDir)) {
    const lang = langEnt.name;
    const dir = path.join(lectureDir, lang);
    if (!langEnt.isDirectory() || !LANGS.includes(lang)) {
      report.error(dir, 1, `_lecture holds one folder per language: ${LANGS.join(", ")}`);
      continue;
    }
    for (const f of listDir(dir)) {
      const file = path.join(dir, f.name);
      const lesson = byId.get(f.name.replace(/\.json$/, ""));
      if (!lesson || !f.name.endsWith(".json")) {
        report.error(file, 1, `lecture files are <lesson-id>.json; "${f.name}" names no lesson of ${s.id}`);
        continue;
      }
      const script = checkLecture(file, fs.readFileSync(file, "utf8"), lang, lesson, s.viz, report);
      if (script) doc(lang).lectures[lesson.fm.id] = script.parts;
    }
  }
  return docs;
}

module.exports = { buildLocales, skeleton, lessonOrder, LANGS, TRANSLATED };
