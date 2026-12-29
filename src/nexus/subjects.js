/*
 * The Nexus across every subject.
 *
 * DSA is the original competitive-programming tree (NEXUS_NODES in
 * server.js, progress from solved problems). Every other subject is an
 * outline in content/nexus/<id>.json: zones are chapters, nodes are concepts,
 * lessons or projects, and `requires` are prerequisites. A require may point
 * into another subject as "<subject>:<id>" (DBMS "B+ trees" needs DSA
 * "Trees"); those links are surfaced as chips on both ends.
 *
 * Progress per node, from data that already exists:
 *   - GATE notes lessons the node teaches (gate_notes_progress, completed);
 *   - GATE PYQs in the node's pool answered correctly (gate_qstate). The pool
 *     is the node's lessons' PYQs, or its explicit `pyqs`, or the questions
 *     in its `pyqTopics` narrowed by `pyqTags`;
 *   - otherwise 0 (beyond-GATE tracks), unlocking by prerequisites.
 * When a node has both lessons and PYQs, mastery is the mean of the two.
 * A node unlocks when its same-subject prerequisites are mastered (or it
 * already has progress); cross-subject prerequisites are advisory chips.
 *
 * Everything static (outlines, layout, PYQ pools) is computed once; the only
 * per-user reads are two small queries, cached in ./user-cache.
 */
const fs = require("fs");
const crypto = require("crypto");
const path = require("path");

const DIR = path.join(__dirname, "..", "..", "content", "nexus");
const SYLLABUS_DIR = path.join(__dirname, "..", "..", "content", "syllabus");

/*
 * Official exam syllabi (content/syllabus/<exam>.json): sections of items,
 * each item one topic the syllabus lists. A node that teaches an item lists
 * it in `syllabus` ("gate-cs:os.ipc"); a subject whose nodes are classified
 * names its exam in `gate.syllabus`. Its GATE view is the nodes with an item;
 * the rest of the subject is beyond the GATE syllabus.
 */
function readSyllabi(dir = SYLLABUS_DIR) {
  const out = new Map(); // exam → { exam, name, year, source, sections, items: Map(id → item) }
  let files = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  } catch {
    return out;
  }
  for (const f of files) {
    const doc = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    const items = new Map();
    for (const sec of doc.sections || []) for (const it of sec.items || []) items.set(it.id, { ...it, section: sec.id, nexus: sec.nexus || [] });
    out.set(doc.exam, { ...doc, items });
  }
  return out;
}

/**
 * How much of each official syllabus the classified subjects teach: per exam
 * and section (only sections with a classified subject), the items no node
 * covers. Unclassified sections are listed as pending.
 */
function syllabusCoverage(docs, syllabi = readSyllabi()) {
  const report = [];
  for (const [exam, syl] of syllabi) {
    for (const sec of syl.sections || []) {
      const mapped = docs.filter((d) => sec.nexus.includes(d.id) && d.gate?.syllabus === exam);
      if (!mapped.length) {
        report.push({ exam, section: sec.id, name: sec.name, pending: true, items: sec.items.length, missing: [] });
        continue;
      }
      const covered = new Set(mapped.flatMap((d) => (d.nodes || []).flatMap((n) => n.syllabus || [])));
      const missing = sec.items.filter((it) => !covered.has(`${exam}:${it.id}`)).map((it) => it.id);
      report.push({ exam, section: sec.id, name: sec.name, pending: false, items: sec.items.length, missing, subjects: mapped.map((d) => d.id) });
    }
  }
  return report;
}
const MAX_PER_ROW = 5;
const DEFAULT_TARGET = 10;

/* Subjects whose nodes come from code instead of their file: the file then
 * carries only the metadata plus "engine". DSA's tree and its solve-count
 * progress live in ./dsa-nodes.js and server.js. */
const ENGINES = new Set(["dsa"]);

/* Brand gradient (#5b8cff → #9b6bff → #2dd4bf), sampled by depth. */
const C1 = [91, 140, 255];
const C2 = [155, 107, 255];
const C3 = [45, 212, 191];
function gradientHex(u) {
  const t = Math.max(0, Math.min(1, u));
  const [a, b, k] = t < 0.55 ? [C1, C2, t / 0.55] : [C2, C3, (t - 0.55) / 0.45];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
}

function readOutlines(dir = DIR) {
  let files = [];
  try {
    files = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && !f.startsWith("_")).sort();
  } catch {
    return [];
  }
  return files.map((f) => {
    const doc = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    doc._file = f;
    return doc;
  });
}

/** Split "subj:id" (cross) or "id" (same subject) into a global key. */
function refKey(subject, ref) {
  return ref.includes(":") ? ref : `${subject}:${ref}`;
}

/**
 * Structural checks for the outlines (used by the validator script, the
 * test suite, and at server start). Returns a list of error strings.
 */
function validateOutlines(docs, dsaNodes, opts = {}) {
  if (opts.strict && !opts.streams) opts = { ...opts, streams: new Set(readStreams().map((x) => x.id)) };
  const errors = [];
  const ids = new Set();
  const keys = new Map(); // global key → requires (global keys)
  // Engine subjects (DSA) bring their nodes from code; a test may pass
  // outlines without the dsa file, so its nodes are always known.
  for (const n of dsaNodes) keys.set(`dsa:${n.id}`, n.requires.map((r) => `dsa:${r}`));
  for (const d of docs) {
    const where = d._file || d.id;
    if (!d.id || !/^[a-z][a-z0-9-]*$/.test(d.id)) errors.push(`${where}: bad subject id`);
    if (ids.has(d.id)) errors.push(`${where}: duplicate subject id ${d.id}`);
    if (d._file && d._file !== `${d.id}.json`) errors.push(`${where}: file name must be ${d.id}.json`);
    ids.add(d.id);
    for (const k of ["name", "short", "group", "icon", "color"]) if (!d[k]) errors.push(`${where}: missing ${k}`);
    if (opts.strict && !d.domain) errors.push(`${where}: missing domain`);
    if (opts.strict && !d.stream) errors.push(`${where}: missing stream`);
    if (opts.strict && !d.engine) {
      for (const n of d.nodes || []) {
        if (typeof n.summary !== "string" || n.summary.trim().split(/\s+/).length < 6) errors.push(`${where}: ${n.id} needs a summary`);
        if (!Array.isArray(n.topics) || n.topics.length < 3 || n.topics.some((t) => typeof t !== "string" || !t.trim())) errors.push(`${where}: ${n.id} needs at least 3 topics`);
      }
    }
    if (d.stream && opts.streams && !opts.streams.has(d.stream)) errors.push(`${where}: unknown stream ${d.stream} (see _streams.json)`);
    if (d.engine) {
      if (!ENGINES.has(d.engine) || d.engine !== d.id) errors.push(`${where}: unknown engine ${d.engine}`);
      continue;
    }
    const zones = Array.isArray(d.zones) ? d.zones : [];
    const nodes = Array.isArray(d.nodes) ? d.nodes : [];
    if (zones.length < 3 || zones.length > 8) errors.push(`${where}: ${zones.length} zones (want 4–7)`);
    if (nodes.length < 12 || nodes.length > 45) errors.push(`${where}: ${nodes.length} nodes (want 12–40)`);
    zones.forEach((z, i) => {
      if (z.level !== i + 1) errors.push(`${where}: zone levels must be 1..N in order`);
    });
    const seen = new Set();
    for (const n of nodes) {
      if (!n.id || !/^[a-z0-9][a-z0-9-]*$/.test(n.id)) errors.push(`${where}: bad node id ${n.id}`);
      if (seen.has(n.id)) errors.push(`${where}: duplicate node ${n.id}`);
      seen.add(n.id);
      if (!zones.some((z) => z.level === n.zone)) errors.push(`${where}: ${n.id} is in unknown zone ${n.zone}`);
      if (!n.name) errors.push(`${where}: ${n.id} has no name`);
      if (!Array.isArray(n.requires)) errors.push(`${where}: ${n.id} requires must be an array`);
      keys.set(`${d.id}:${n.id}`, (n.requires || []).map((r) => refKey(d.id, r)));
    }
    for (const z of zones) {
      const count = nodes.filter((n) => n.zone === z.level).length;
      if (count === 0) errors.push(`${where}: zone ${z.level} is empty`);
      if (count > 10) errors.push(`${where}: zone ${z.level} has ${count} nodes (max 10)`);
    }
  }
  // Dangling requires.
  for (const [k, reqs] of keys) {
    for (const r of reqs) {
      if (!keys.has(r)) errors.push(`${k} requires unknown ${r}`);
      if (r === k) errors.push(`${k} requires itself`);
    }
  }
  // Cycles across the whole web (iterative DFS, colours).
  const colour = new Map();
  for (const start of keys.keys()) {
    if (colour.get(start)) continue;
    const stack = [[start, 0]];
    colour.set(start, 1);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const reqs = (keys.get(top[0]) || []).filter((r) => keys.has(r));
      if (top[1] < reqs.length) {
        const next = reqs[top[1]++];
        const c = colour.get(next);
        if (c === 1) {
          errors.push(`cycle through ${next} ← ${top[0]}`);
        } else if (!c) {
          colour.set(next, 1);
          stack.push([next, 0]);
        }
      } else {
        colour.set(top[0], 2);
        stack.pop();
      }
    }
  }
  // Syllabus items exist, and belong to the exam the subject is classified for.
  const syllabi = opts.syllabi || readSyllabi();
  for (const d of docs) {
    const exam = d.gate?.syllabus || null;
    if (exam && !syllabi.has(exam)) errors.push(`${d._file || d.id}: unknown syllabus ${exam}`);
    for (const n of d.nodes || []) {
      if (n.syllabus === undefined) continue;
      if (!exam) errors.push(`${d.id}:${n.id} lists syllabus items but the subject has no gate.syllabus`);
      if (!Array.isArray(n.syllabus) || !n.syllabus.length) errors.push(`${d.id}:${n.id} syllabus must be a non-empty list (leave it out for beyond-syllabus nodes)`);
      for (const ref of n.syllabus || []) {
        const [ex, id] = String(ref).split(":");
        if (ex !== exam || !syllabi.get(ex)?.items.has(id)) errors.push(`${d.id}:${n.id} unknown syllabus item ${ref}`);
        else if (!syllabi.get(ex).items.get(id).nexus.includes(d.id)) errors.push(`${d.id}:${n.id} syllabus item ${ref} belongs to another subject`);
      }
    }
  }
  // GATE topic keys exist in the bank.
  if (opts.bank) {
    const topics = new Set(opts.bank.questions.map((q) => `${q.subject}/${q.topic}`));
    for (const d of docs) {
      for (const n of d.nodes || []) {
        for (const t of n.pyqTopics || []) if (!topics.has(t)) errors.push(`${d.id}:${n.id} unknown pyqTopic ${t}`);
        for (const q of n.pyqs || []) if (!opts.bank.byId.has(q)) errors.push(`${d.id}:${n.id} unknown PYQ ${q}`);
      }
    }
  }
  return errors;
}

/**
 * Lay a subject's nodes out in its zone tiers: rows of at most MAX_PER_ROW,
 * each node placed near the mean x of its parents so links stay short and
 * rarely cross. Returns Map(id → { x (0–100), row }).
 */
function layoutSubject(doc) {
  const out = new Map();
  const byId = new Map(doc.nodes.map((n) => [n.id, n]));
  for (const z of doc.zones) {
    const zn = doc.nodes.filter((n) => n.zone === z.level);
    // Depth inside the zone, so a node sits below a same-zone prerequisite.
    const depth = new Map();
    const dz = (n, guard = 0) => {
      if (depth.has(n.id)) return depth.get(n.id);
      if (guard > 50) return 0;
      let d = 0;
      for (const r of n.requires || []) {
        const p = byId.get(r);
        if (p && p.zone === z.level) d = Math.max(d, dz(p, guard + 1) + 1);
      }
      depth.set(n.id, d);
      return d;
    };
    const bary = (n, i) => {
      const xs = (n.requires || []).map((r) => out.get(r)?.x).filter((x) => x != null);
      return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 50 + (i - zn.length / 2) * 0.01;
    };
    // One row per in-zone depth (a prerequisite always sits above what it
    // unlocks), each split into balanced rows of at most MAX_PER_ROW.
    // Nodes are placed in depth order so barycentres see their parents.
    const entries = zn.map((n, i) => ({ n, d: dz(n), i }));
    const depths = [...new Set(entries.map((e) => e.d))].sort((a, b) => a - b);
    let r = 0;
    let pending = null; // a lone node waiting to share its row with its lone child
    const place = (row, rowIndex) => {
      if (row.length === 1) {
        // A lone node sits under its parents (clamped to the frame).
        out.set(row[0].n.id, { x: Math.round(Math.max(10, Math.min(90, row[0].b)) * 10) / 10, row: rowIndex });
        return;
      }
      // Even spread in [8, 92]; odd rows shift a quarter step so the web
      // staggers instead of stacking in columns.
      const step = 84 / row.length;
      const shift = rowIndex % 2 === 1 && row.length < MAX_PER_ROW ? step / 4 : 0;
      row.forEach((e, i) => out.set(e.n.id, { x: Math.round((8 + step * (i + 0.5) + shift) * 10) / 10, row: rowIndex }));
    };
    for (const d of depths) {
      const group = entries.filter((e) => e.d === d);
      for (const e of group) e.b = bary(e.n, e.i);
      group.sort((a, b) => a.b - b.b || a.i - b.i);
      // Two lone links of a chain share a row, side by side (a short
      // horizontal strand), instead of stacking a tall ladder.
      if (pending && group.length === 1) {
        const [a, b] = [pending, group[0]];
        const left = a.b <= 50;
        const ax = Math.max(14, Math.min(86, a.b));
        const bx = left ? Math.min(90, ax + 34) : Math.max(10, ax - 34);
        out.set(a.n.id, { x: Math.round(ax * 10) / 10, row: r });
        out.set(b.n.id, { x: Math.round(bx * 10) / 10, row: r });
        r++;
        pending = null;
        continue;
      }
      if (pending) {
        place([pending], r++);
        pending = null;
      }
      if (group.length === 1) {
        pending = group[0];
        continue;
      }
      const parts = Math.ceil(group.length / MAX_PER_ROW);
      const base = Math.floor(group.length / parts);
      let extra = group.length % parts;
      let k = 0;
      for (let p = 0; p < parts; p++) {
        const size = base + (extra-- > 0 ? 1 : 0);
        place(group.slice(k, k + size), r++);
        k += size;
      }
    }
    if (pending) place([pending], r++);
  }
  untangle(doc, out);
  return out;
}

/**
 * Barycentre sweeps over the whole subject (Sugiyama-style): each layer
 * (zone, row) is re-ordered by the mean x of its neighbours, downward using
 * prerequisites and upward using what each node unlocks, nearer layers
 * weighing more. Rows keep their members; only the order and spacing change,
 * so links run short and cross as little as possible.
 */
function untangle(doc, pos) {
  const zoneIndex = new Map(doc.zones.map((z, i) => [z.level, i]));
  const layerOf = (n) => zoneIndex.get(n.zone) * 100 + pos.get(n.id).row;
  const layers = new Map();
  for (const n of doc.nodes) {
    const k = layerOf(n);
    if (!layers.has(k)) layers.set(k, []);
    layers.get(k).push(n);
  }
  const keys = [...layers.keys()].sort((a, b) => a - b);
  const rank = new Map(keys.map((k, i) => [k, i]));
  const ids = new Set(doc.nodes.map((n) => n.id));
  const parents = new Map(doc.nodes.map((n) => [n.id, (n.requires || []).filter((r) => ids.has(r))]));
  const children = new Map(doc.nodes.map((n) => [n.id, []]));
  for (const n of doc.nodes) for (const r of parents.get(n.id)) children.get(r).push(n.id);
  const L = new Map(doc.nodes.map((n) => [n.id, rank.get(layerOf(n))]));
  const spread = (list) => {
    if (list.length === 1) return; // a lone node keeps its place under its parents
    const step = 84 / list.length;
    const shift = list.length < MAX_PER_ROW && L.get(list[0].id) % 2 === 1 ? step / 4 : 0;
    list.forEach((n, i) => {
      pos.get(n.id).x = Math.round((8 + step * (i + 0.5) + shift) * 10) / 10;
    });
  };
  const bary = (id, nbrs) => {
    let s = 0;
    let w = 0;
    for (const m of nbrs) {
      const wt = 1 / Math.max(1, Math.abs(L.get(m) - L.get(id)));
      s += pos.get(m).x * wt;
      w += wt;
    }
    return w ? s / w : pos.get(id).x;
  };
  for (let sweep = 0; sweep < 6; sweep++) {
    const down = sweep % 2 === 0;
    const order = down ? keys : [...keys].reverse();
    for (const k of order) {
      const list = layers.get(k);
      const b = new Map(list.map((n) => [n.id, bary(n.id, down ? parents.get(n.id) : children.get(n.id))]));
      list.sort((a, c) => b.get(a.id) - b.get(c.id) || pos.get(a.id).x - pos.get(c.id).x);
      if (list.length === 1) {
        const p = parents.get(list[0].id);
        if (p.length) pos.get(list[0].id).x = Math.round(Math.max(10, Math.min(90, bary(list[0].id, p))) * 10) / 10;
      } else spread(list);
    }
  }
}

let registry = null;

/**
 * Load (once) every outline and derive the static parts: layout, global
 * index, reverse cross-subject links. `dsaNodes` is NEXUS_NODES.
 */
function loadRegistry(dsaNodes) {
  if (registry && registry.dsaNodes === dsaNodes) return registry;
  const docs = readOutlines();
  const errors = validateOutlines(docs, dsaNodes);
  if (errors.length) console.error(`[nexus] outline problems:\n  ${errors.slice(0, 20).join("\n  ")}`);
  const subjects = new Map();
  for (const d of docs.sort((a, b) => (a.order || 99) - (b.order || 99) || a.id.localeCompare(b.id))) {
    const meta = {
      id: d.id,
      name: d.name,
      short: d.short,
      group: d.group,
      domain: d.domain || d.group || "other",
      stream: d.stream || d.domain || d.group || "other",
      order: d.order,
      icon: d.icon,
      color: d.color,
      description: d.description || "",
      pyqSubject: d.gate?.pyqSubject || null,
      notesSubject: d.gate?.notesSubject || null,
      syllabus: d.gate?.syllabus || null,
      engine: d.engine || null,
      rankTitle: d.rankTitle || null,
    };
    if (d.engine === "dsa") {
      // Nodes from code; their x is already 0–100, one row per Rift zone.
      const zonesUsed = [...new Set(dsaNodes.map((n) => n.zone))].sort((x, y) => x - y);
      subjects.set(d.id, {
        meta,
        doc: null,
        engine: "dsa",
        shape: { zones: zonesUsed.map((level) => ({ level })), nodes: dsaNodes.map((n) => ({ id: n.id, zone: n.zone, requires: n.requires })) },
        layout: new Map(dsaNodes.map((n) => [n.id, { x: n.x, row: 0 }])),
      });
      continue;
    }
    if (d.engine) continue;
    const layout = layoutSubject(d);
    const zc = d.zones.length;
    subjects.set(d.id, {
      meta,
      doc: d,
      shape: d,
      zoneColor: new Map(d.zones.map((z, i) => [z.level, gradientHex(zc > 1 ? i / (zc - 1) : 0)])),
      layout,
    });
  }
  // Global name index (for chips) and reverse links ("unlocks" in other subjects).
  const names = new Map();
  for (const n of dsaNodes) names.set(`dsa:${n.id}`, { subject: "dsa", id: n.id, name: n.name });
  for (const [sid, s] of subjects) {
    if (!s.doc) continue;
    for (const n of s.doc.nodes) names.set(`${sid}:${n.id}`, { subject: sid, id: n.id, name: n.name });
  }
  const crossUnlocks = new Map(); // global key → [global key of dependant in another subject]
  for (const [sid, s] of subjects) {
    if (!s.doc) continue;
    for (const n of s.doc.nodes) {
      for (const r of n.requires || []) {
        if (!r.includes(":") || !names.has(r)) continue;
        if (!crossUnlocks.has(r)) crossUnlocks.set(r, []);
        crossUnlocks.get(r).push(`${sid}:${n.id}`);
      }
    }
  }
  registry = { dsaNodes, subjects, names, crossUnlocks, errors, pools: null, poolsBank: null };
  return registry;
}

/** Static PYQ pools per node, recomputed only when the bank or notes change. */
function nodePools(reg, bank, notes) {
  if (reg.pools && reg.poolsBank === bank && reg.poolsNotes === notes) return reg.pools;
  const byTopic = new Map();
  for (const q of bank?.questions || []) {
    const k = `${q.subject}/${q.topic}`;
    if (!byTopic.has(k)) byTopic.set(k, []);
    byTopic.get(k).push(q);
  }
  const pools = new Map(); // global key → string[] question ids
  for (const [sid, s] of reg.subjects) {
    if (!s.doc) continue;
    const notesSubj = s.meta.notesSubject ? notes?.subjects?.get(s.meta.notesSubject) : null;
    for (const n of s.doc.nodes) {
      const ids = new Set();
      for (const l of n.lessons || []) {
        const [sub, lid] = l.includes("/") ? l.split("/") : [null, l];
        const book = sub ? notes?.subjects?.get(sub) : notesSubj;
        for (const q of book?.lessons.get(lid)?.lesson?.pyqs || []) ids.add(q);
      }
      for (const q of n.pyqs || []) ids.add(q);
      if (!ids.size) {
        const subs = (n.pyqTags || []).map((t) => t.toLowerCase());
        for (const t of n.pyqTopics || []) {
          for (const q of byTopic.get(t) || []) {
            if (!subs.length || (q.tags || []).some((tag) => subs.some((s2) => String(tag).toLowerCase().includes(s2)))) ids.add(q.id);
          }
        }
        // Tags too narrow for this bank: fall back to the whole topic.
        if (!ids.size && subs.length) for (const t of n.pyqTopics || []) for (const q of byTopic.get(t) || []) ids.add(q.id);
      }
      pools.set(`${sid}:${n.id}`, [...ids].filter((id) => !bank || bank.byId.has(id)));
    }
  }
  reg.pools = pools;
  reg.poolsBank = bank;
  reg.poolsNotes = notes;
  return pools;
}

/**
 * Progress for every non-DSA subject.
 * @param reg      loadRegistry()
 * @param dsaNodes the computed DSA nodes (with progress / completed)
 * @param state    { qstate: Map(qid → { attempts, correct }), lessons: Set("subject/lesson"),
 *                   notesVisible?: Set(notes subject ids this reader may open) }
 * @param bank     loadGateBank()
 * @param notes    loadGateNotes()
 * @returns Map(subjectId → { nodes, zones })
 */
function computeSubjects(reg, dsaNodes, state, bank, notes) {
  const pools = nodePools(reg, bank, notes);
  const status = new Map(); // global key → { completed, progress, name }
  for (const n of dsaNodes) status.set(`dsa:${n.id}`, n);
  const raw = new Map();
  // Pass 1: progress (independent of unlocks).
  for (const [sid, s] of reg.subjects) {
    if (!s.doc) continue;
    const list = [];
    for (const n of s.doc.nodes) {
      const key = `${sid}:${n.id}`;
      const pool = pools.get(key) || [];
      let correct = 0;
      let attempted = 0;
      let attempts = 0;
      let rights = 0;
      // Memory: when this node's PYQs were last answered right, and the
      // spaced-repetition interval they have reached (for fading).
      let lastAt = 0;
      let ivSum = 0;
      let ivN = 0;
      let touched = 0;
      for (const q of pool) {
        const st = state.qstate.get(q);
        if (!st || !st.attempts) continue;
        attempted++;
        attempts += st.attempts;
        rights += st.correct;
        if (st.lastAt) touched = Math.max(touched, st.lastAt);
        if (st.correct > 0) {
          correct++;
          if (st.lastAt) lastAt = Math.max(lastAt, st.lastAt);
          ivSum += st.interval || 0;
          ivN++;
        }
      }
      const target = pool.length ? Math.min(pool.length, n.target || DEFAULT_TARGET) : 0;
      // Lessons count only where the reader can open them (a notes subject
      // still in staff preview is hidden from members).
      const notesOk = s.meta.notesSubject && (!state.notesVisible || state.notesVisible.has(s.meta.notesSubject));
      // "sql/having" is a lesson of another subject that this course shows as its own.
      const keyOf = (l) => (l.includes("/") ? l : `${s.meta.notesSubject}/${l}`);
      const seen = (l) => !l.includes("/") || !state.notesVisible || state.notesVisible.has(l.split("/")[0]);
      const lessons = notesOk ? (n.lessons || []).filter(seen) : [];
      const lessonsDone = lessons.filter((l) => state.lessons.has(keyOf(l))).length;
      for (const l of lessons) touched = Math.max(touched, state.lessonsAt?.get(keyOf(l)) || 0);
      const parts = [];
      if (target) parts.push(Math.min(1, correct / target));
      if (lessons.length) parts.push(lessonsDone / lessons.length);
      const studied = parts.length ? Math.min(100, Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100)) : 0;
      // Passed by a quick check ("Test out"): mastered, with its study progress kept for fair XP.
      const testedOut = !!state.testouts?.has(key);
      const progress = testedOut ? 100 : studied;
      const pos = s.layout.get(n.id) || { x: 50, row: 0 };
      const node = {
        id: n.id,
        subject: sid,
        zone: n.zone,
        name: n.name,
        icon: n.icon || "target",
        desc: n.desc || "",
        kind: n.kind || "concept",
        optional: n.optional === true || (n.optional !== false && n.kind === "project"),
        tags: n.pyqTopics || [],
        requires: (n.requires || []).filter((r) => !r.includes(":")),
        target: target || (lessons.length ? lessons.length : 0),
        x: pos.x,
        row: pos.row,
        difficulty: [0, 0],
        xpReward: n.xpReward || 50,
        resources: n.resources || [],
        solved: target ? Math.min(correct, target) : lessonsDone,
        progress,
        metric: {
          pyq: target ? { pool: pool.length, target, correct, attempted, accuracy: attempts ? Math.round((rights / attempts) * 100) : null } : null,
          lessons: lessons.length ? { done: lessonsDone, total: lessons.length, subject: s.meta.notesSubject, ids: lessons } : null,
        },
        completed: progress >= 100,
        ...(testedOut ? { testedOut: true, studyProgress: studied } : {}),
        memory: lastAt ? { lastAt, interval: ivN ? ivSum / ivN : 0 } : null,
        touchedAt: touched || 0,
        _cross: (n.requires || []).filter((r) => r.includes(":")),
      };
      status.set(key, node);
      list.push(node);
    }
    raw.set(sid, list);
  }
  // Pass 2: unlocks and chips.
  const chip = (k) => {
    const nm = reg.names.get(k);
    const st = status.get(k);
    const sm = subjectMeta(reg, nm.subject);
    return { subject: nm.subject, subjectShort: sm.short, subjectName: sm.name, id: nm.id, name: nm.name, completed: !!st?.completed, progress: st?.progress || 0 };
  };
  const out = new Map();
  for (const [sid, s] of reg.subjects) {
    if (!s.doc) continue;
    const list = raw.get(sid);
    for (const node of list) {
      // Same-subject prerequisites gate the unlock, so every subject can be
      // started on its own; cross-subject ones are shown as "Needs" chips
      // (crossReady says whether they are all mastered).
      const reqs = node.requires.map((r) => `${sid}:${r}`).filter((k) => status.has(k));
      node.unlocked = reqs.length === 0 || reqs.every((k) => status.get(k).completed) || node.progress > 0;
      node.crossReady = node._cross.every((k) => status.get(k)?.completed);
      node.crossRequires = node._cross.filter((k) => reg.names.has(k)).map(chip);
      node.crossUnlocks = (reg.crossUnlocks.get(`${sid}:${node.id}`) || []).map(chip);
      delete node._cross;
    }
    const zones = s.doc.zones.map((z) => {
      const zn = list.filter((n) => n.zone === z.level);
      const done = zn.filter((n) => n.completed).length;
      return {
        level: z.level,
        name: z.name,
        color: s.zoneColor.get(z.level),
        glow: "none",
        xpRequired: 0,
        probsRequired: 0,
        minR: 0,
        maxR: 0,
        unlocked: true,
        locked: !zn.some((n) => n.unlocked),
        completed: zn.length > 0 && done === zn.length,
        current: false,
        nodeCount: zn.length,
        nodesCompleted: done,
        zoneProgress: zn.length ? Math.round((done / zn.length) * 100) : 0,
        rows: Math.max(1, ...zn.map((n) => n.row + 1)),
      };
    });
    const cur = zones.find((z) => !z.locked && !z.completed) || zones[0];
    if (cur) cur.current = true;
    out.set(sid, { nodes: list, zones });
  }
  return out;
}

/** A subject's metadata (DSA works even without its file). */
function subjectMeta(reg, id) {
  return reg.subjects.get(id)?.meta || { id, name: id.toUpperCase(), short: id.toUpperCase(), engine: id === "dsa" ? "dsa" : null };
}

/** Cross-subject chips for DSA nodes (DSA itself has no cross requires). */
function dsaCrossUnlocks(reg, dsaNodeId, computed) {
  return (reg.crossUnlocks.get(`dsa:${dsaNodeId}`) || []).map((k) => {
    const nm = reg.names.get(k);
    const sm = subjectMeta(reg, nm.subject);
    const st = computed.get(nm.subject)?.nodes.find((n) => n.id === nm.id);
    return { subject: nm.subject, subjectShort: sm.short, subjectName: sm.name, id: nm.id, name: nm.name, completed: !!st?.completed, progress: st?.progress || 0 };
  });
}

/** One card per subject for the switcher and the "All subjects" overview. */
function subjectSummaries(reg, dsa, computed) {
  const rows = [];
  for (const [sid, s] of reg.subjects) {
    const data = s.engine === "dsa" ? dsa : computed.get(sid);
    if (!data) continue;
    const nodes = data.nodes;
    const done = nodes.filter((n) => n.completed).length;
    // Which subjects this one builds on, and how many skills link them.
    const needs = {};
    if (!s.engine) for (const n of nodes) for (const c of n.crossRequires) needs[c.subject] = (needs[c.subject] || 0) + 1;
    rows.push({
      needs,
      ...s.meta,
      nodeCount: nodes.length,
      zoneCount: data.zones.length,
      completed: done,
      unlocked: nodes.filter((n) => n.unlocked && !n.completed).length,
      progress: nodes.length ? Math.round(nodes.reduce((a, n) => a + n.progress, 0) / nodes.length) : 0,
      xpEarned: nodes.filter((n) => n.completed).reduce((a, n) => a + (n.xpReward || 0), 0),
      xpTotal: nodes.reduce((a, n) => a + (n.xpReward || 0), 0),
      crossLinks: s.engine ? 0 : nodes.reduce((a, n) => a + n.crossRequires.length, 0),
    });
  }
  return rows.sort((a, b) => a.order - b.order);
}

/**
 * The web is split in two so it opens instantly:
 *
 *  structure  everything that only changes when the subject files change:
 *             subjects, zones, nodes, links, goal routes. Versioned by a
 *             content hash and cached forever (browser + device storage).
 *  state      the reader's numbers for that structure, in the same order:
 *             per zone [done, count, progress%, flags] and per node
 *             [progress%, state, count label, days since last review,
 *             review interval days, studied in the last 24 h].
 */
function webStructure(reg, dsa) {
  if (reg.structure) return reg.structure;
  const clusters = [];
  for (const [sid, s] of reg.subjects) {
    const zones = s.engine === "dsa" ? dsa.zones.map((z) => ({ level: z.level, name: z.name, color: z.color })) : s.doc.zones.map((z) => ({ level: z.level, name: z.name, color: s.zoneColor.get(z.level) }));
    const nodes = s.engine === "dsa"
      ? reg.dsaNodes.map((n) => ({ id: n.id, n: n.name, z: n.zone, req: n.requires, xp: n.xpReward, ...(n.icon ? { i: n.icon } : {}), x: n.x }))
      : s.doc.nodes.map((n) => {
          const out = { id: n.id, n: n.name, z: n.zone, req: (n.requires || []).filter((r) => !r.includes(":")), xp: n.xpReward || 50 };
          // The subject tree's layout (x 0–100, row in its zone): a tree paints from the structure alone.
          const pos = s.layout?.get(n.id);
          if (pos) {
            out.x = pos.x;
            if (pos.row) out.r = pos.row;
          }
          const cross = (n.requires || []).filter((r) => r.includes(":") && reg.names.has(r));
          if (cross.length) out.cx = cross;
          if (n.kind && n.kind !== "concept") out.k = n.kind;
          if (n.icon) out.i = n.icon;
          // Course links: the GATE notes lessons this node teaches.
          if (s.meta.notesSubject && n.lessons?.length) out.ls = n.lessons;
          if (n.optional === true || (n.optional !== false && n.kind === "project")) out.o = 1;
          // On the GATE syllabus (classified subjects only; the rest is beyond it).
          if (s.meta.syllabus && n.syllabus?.length) out.g = 1;
          return out;
        });
    const gate = s.meta.pyqSubject || s.meta.notesSubject ? { pyq: s.meta.pyqSubject || null, notes: s.meta.notesSubject || null, ...(s.meta.syllabus ? { syllabus: s.meta.syllabus } : {}) } : null;
    clusters.push({ id: sid, name: s.meta.name, short: s.meta.short, domain: s.meta.domain, stream: s.meta.stream, order: s.meta.order ?? 99, engine: s.engine || null, ...(gate ? { gate } : {}), description: s.meta.description || "", zones, nodes });
  }
  const routes = readRoutes(reg);
  const streams = readStreams();
  const hubs = readHubs();
  const body = { clusters, routes, streams, ...(hubs ? { hubs } : {}) };
  const version = crypto.createHash("sha1").update(JSON.stringify(body)).digest("hex").slice(0, 12);
  reg.structure = { version, ...body };
  return reg.structure;
}

/**
 * The DSA skill nodes' summaries and topics (content/nexus/_dsa-content.json),
 * kept apart from the nodes themselves, which live in code.
 */
function readDsaContent(dir = DIR) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, "_dsa-content.json"), "utf8")).nodes || {};
  } catch {
    return {};
  }
}

/** Missing DSA content entries (the nexus check fails on any). */
function dsaContentGaps(dsaNodes, dir = DIR) {
  const c = readDsaContent(dir);
  return dsaNodes.filter((n) => !c[n.id]?.summary || !Array.isArray(c[n.id]?.topics) || c[n.id].topics.length < 3).map((n) => n.id);
}

/**
 * Where Learn courses and GATE subjects live in the Nexus
 * (content/nexus/_hubs.json): each maps to one Nexus subject.
 */
function readHubs(dir = DIR) {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, "_hubs.json"), "utf8"));
    return { gate: raw.gate || {}, learn: raw.learn || [] };
  } catch {
    return null;
  }
}

/**
 * Streams (content/nexus/_streams.json): how subjects group on the radial
 * overview, in their order around the circle, each with its accent hue.
 */
function readStreams(dir = DIR) {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, "_streams.json"), "utf8")).streams || [];
    return raw.map((x, i) => ({ id: x.id, name: x.name, hue: x.hue || "#6366f1", order: x.order ?? i + 1 })).sort((a, b) => a.order - b.order);
  } catch {
    return [];
  }
}

/** Goal routes (content/nexus/_routes.json): named sets of subjects. */
function readRoutes(reg) {
  let raw = [];
  try {
    raw = JSON.parse(fs.readFileSync(path.join(DIR, "_routes.json"), "utf8")).routes || [];
  } catch {
    return [];
  }
  return raw
    .map((r) => {
      const subjects = r.group
        ? [...reg.subjects.values()].filter((s) => s.meta.group === r.group).map((s) => s.meta.id)
        : (r.subjects || []).filter((id) => reg.subjects.has(id));
      return { id: r.id, name: r.name, description: r.description || "", subjects };
    })
    .filter((r) => r.subjects.length);
}

function webState(reg, dsa, computed, now = Date.now()) {
  const day = 86400000;
  const subjects = {};
  for (const [sid, s] of reg.subjects) {
    const data = s.engine === "dsa" ? dsa : computed.get(sid);
    if (!data) continue;
    const zones = data.zones.map((z) => [z.nodesCompleted, z.nodeCount, z.zoneProgress, (z.locked ? 1 : 0) | (z.current ? 2 : 0) | (z.completed ? 4 : 0)]);
    const nodes = data.nodes.map((n) => {
      const c = s.engine === "dsa" ? `${n.solved}/${n.target}` : countLabel(n);
      const ag = n.memory?.lastAt ? Math.round(((now - n.memory.lastAt) / day) * 10) / 10 : -1;
      const iv = n.memory ? Math.round(n.memory.interval * 10) / 10 : 0;
      const rc = n.touchedAt && now - n.touchedAt < day ? 1 : 0;
      // Days since it was last studied (-1: never): "continue where you left off".
      const td = n.touchedAt ? Math.round(((now - n.touchedAt) / day) * 100) / 100 : -1;
      return [n.progress, n.completed ? 2 : n.unlocked ? 1 : 0, c, ag, iv, rc, td];
    });
    subjects[sid] = { zones, nodes };
  }
  return { version: webStructure(reg, dsa).version, subjects };
}

/** The short count under a node (mirrors the client's nodeCountLabel). */
function countLabel(n) {
  const m = n.metric;
  if (m?.pyq) return `${Math.min(m.pyq.correct, m.pyq.target)}/${m.pyq.target} PYQs`;
  if (m?.lessons) return `${m.lessons.done}/${m.lessons.total} lesson${m.lessons.total === 1 ? "" : "s"}`;
  return n.kind === "project" ? "project" : `${n.progress}%`;
}

module.exports = {
  readSyllabi,
  syllabusCoverage,
  readDsaContent,
  dsaContentGaps,
  readStreams,
  readHubs,
  webStructure,
  webState,
  readRoutes,
  subjectMeta,
  readOutlines,
  validateOutlines,
  layoutSubject,
  loadRegistry,
  nodePools,
  computeSubjects,
  dsaCrossUnlocks,
  subjectSummaries,
  gradientHex,
};
