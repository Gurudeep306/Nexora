/* Databases, part 2: ER model, SQL, relational algebra and calculus, indexing, concurrency control, recovery. */
import { F, pool, R, k, code, tbl, range, sum, fx, rng, hash, rawFig, T } from '../lib.mjs'
const s = 'db'
const uniq = (xs) => [...new Set(xs)]
const and = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)
const sq = (x) => code(x, 'sql')
const cap = (x) => x[0].toUpperCase() + x.slice(1)
const pl = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`
const mean = (xs) => sum(xs) / xs.length
/* The real SQL engine of Node checks the hand evaluation; without it the check is skipped. */
let DB = null
try { ({ DatabaseSync: DB } = await import('node:sqlite')) } catch { /* older Node */ }
/** Runs a query on { name: { cols, rows, extra } }: an array of row arrays, or null without the engine. */
function sqlRun(tables, q, before = '') {
  if (!DB) return null
  const d = new DB(':memory:')
  d.exec('PRAGMA foreign_keys = OFF')
  for (const [n, t] of Object.entries(tables)) {
    d.exec(`CREATE TABLE ${n} (${t.cols.map((c) => `${c}${t.type?.[c] ? ` ${t.type[c]}` : ''}`).join(', ')}${t.extra ? `, ${t.extra}` : ''})`)
    const p = d.prepare(`INSERT INTO ${n} VALUES (${t.cols.map(() => '?').join(', ')})`)
    for (const r of t.rows) p.run(...r)
  }
  d.exec('PRAGMA foreign_keys = ON')
  if (before) d.exec(before)
  const out = d.prepare(q).all().map((o) => Object.values(o))
  d.close()
  return out
}
const nul = (v) => (v === null ? 'NULL' : v)
const show = (n, t) => `**${n}**\n\n${tbl(t.cols, t.rows.map((r) => r.map(nul)))}`
const shows = (o) => Object.entries(o).map(([n, t]) => show(n, t)).join('\n\n')

/* ── ER model ── */
const dia = (x, y, l, dbl) => `<path d="M${x - 44},${y} L${x},${y - 28} L${x + 44},${y} L${x},${y + 28} z"/>${dbl ? `<path d="M${x - 36},${y} L${x},${y - 22} L${x + 36},${y} L${x},${y + 22} z"/>` : ''}` + T(x, y + 5, l, 'font-size="14"')
const box = (x, y, l, dbl) => `<rect x="${x - 40}" y="${y - 20}" width="80" height="40"/>${dbl ? `<rect x="${x - 35}" y="${y - 15}" width="70" height="30"/>` : ''}` + T(x, y + 5, l)
const ln = (x1, y1, x2, y2, dbl) => (dbl ? (y1 === y2 ? `<path d="M${x1},${y1 - 3} H${x2} M${x1},${y1 + 3} H${x2}"/>` : `<path d="M${x1 - 3},${y1} V${y2} M${x1 + 3},${y1} V${y2}"/>`) : `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`)
function erFig(ents, rels, weak, mv) {
  const X = ents.map((_, i) => 60 + i * 230)
  const y = mv.length ? 100 : 50
  const o = ents.map((e, i) => box(X[i], y, e))
  rels.forEach((q, i) => {
    const m = X[i] + 115
    o.push(dia(m, y, q.n), ln(X[i] + 40, y, m - 44, y, q.tl), ln(m + 44, y, X[i + 1] - 40, y, q.tr), T(X[i] + 54, y - 10, q.c[0]), T(X[i + 1] - 54, y - 10, q.c[1]))
  })
  weak.forEach((w) => { const x = X[w.at]; o.push(ln(x, y + 20, x, y + 55), dia(x, y + 83, w.r, true), ln(x, y + 111, x, y + 146, true), box(x, y + 166, w.n, true), T(x + 15, y + 40, '1'), T(x + 17, y + 134, 'N')) })
  mv.forEach((m) => { const x = X[m.at]; o.push(`<ellipse cx="${x}" cy="28" rx="38" ry="20"/><ellipse cx="${x}" cy="28" rx="33" ry="15"/>`, T(x, 33, m.n, 'font-size="14"'), ln(x, 48, x, y - 20)) })
  return rawFig(X.at(-1) + 60, y + (weak.length ? 200 : 45), 'ER diagram with rectangles for entity sets and diamonds for relationship sets', o.join('\n'))
}
const ERULE = 'Every table must have a primary key, no column may hold NULL, and all single-valued attributes of an entity must be stored together in exactly one row of the database.'
const ERST = [
  { t: 'A university database has the entity sets **Student**, **Course** and **Hostel**.', base: ['Student', 'Course', 'Hostel'],
    v: [[['Each student lives in exactly one hostel, and a hostel has many students.', 0, 'Student is on the N side and takes part totally: put the hostel key in Student'], ['Some students live in one hostel and the others live in none. A hostel has many students.', 1, 'Student takes part only partially, so a hostel column in Student would be NULL at times: use a table Lives(student, hostel)']],
      [['A student registers for many courses, and a course has many students.', 1, 'M:N always needs its own table'], ['Each course has exactly one student as its representative, and a student may represent many courses.', 0, 'Course is on the N side and takes part totally: put the student key in Course']],
      [['A student may have several phone numbers, and all of them are stored.', 1, 'a multivalued attribute needs its own table'], ['Each course is taught in numbered sections. A section number is unique only inside its course.', 1, 'Section is a weak entity set: one table that also holds the course key']]] },
  { t: 'A hospital database has the entity sets **Doctor**, **Patient** and **Ward**.', base: ['Doctor', 'Patient', 'Ward'],
    v: [[['A patient may be treated by many doctors, and a doctor treats many patients.', 1, 'M:N always needs its own table'], ['Each patient is treated by exactly one doctor, and a doctor may treat many patients.', 0, 'Patient is on the N side and takes part totally: put the doctor key in Patient']],
      [['Each ward is headed by exactly one doctor, and a doctor heads at most one ward. Some doctors head no ward.', 0, 'this is 1:1 and Ward takes part totally: put the doctor key in Ward'], ['Some patients are admitted to one ward, and the others to none. A ward has many patients.', 1, 'Patient takes part only partially, so a ward column in Patient would be NULL at times: use a separate table']],
      [['Every ward has beds. A bed number is unique only inside its ward.', 1, 'Bed is a weak entity set: one table that also holds the ward key'], ['A doctor may have several qualifications, and all of them are stored.', 1, 'a multivalued attribute needs its own table']]] },
  { t: 'A company database has the entity sets **Employee**, **Project** and **Laptop**.', base: ['Employee', 'Project', 'Laptop'],
    v: [[['Every employee has exactly one laptop, and every laptop belongs to exactly one employee.', -1, 'this is 1:1 and total on both sides: Employee and Laptop fit into one table'], ['Every laptop belongs to exactly one employee. An employee has at most one laptop, and some employees have none.', 0, 'this is 1:1 and total only for Laptop: put the employee key in Laptop']],
      [['An employee works on many projects, and a project has many employees.', 1, 'M:N always needs its own table'], ['Each employee works on exactly one project, and a project has many employees.', 0, 'Employee is on the N side and takes part totally: put the project key in Employee'], ['Some employees work on one project, and the others on none. A project has many employees.', 1, 'Employee takes part only partially, so a project column would be NULL at times: use a separate table']],
      [['Employees may have dependants. The name of a dependant is unique only for one employee.', 1, 'Dependant is a weak entity set: one table that also holds the employee key'], ['Each project has exactly one manager, who is an employee. An employee may manage many projects.', 0, 'Project is on the N side and takes part totally: put the manager key in Project']]] },
  { t: 'A library database has the entity sets **Book**, **Author** and **Publisher**.', base: ['Book', 'Author', 'Publisher'],
    v: [[['A book may have many authors, and an author may write many books.', 1, 'M:N always needs its own table'], ['Each book has exactly one author, and an author may write many books.', 0, 'Book is on the N side and takes part totally: put the author key in Book']],
      [['Each book has exactly one publisher, and a publisher has many books.', 0, 'Book is on the N side and takes part totally: put the publisher key in Book'], ['Some books have one publisher, and the others are self-published and have none. A publisher has many books.', 1, 'Book takes part only partially, so a publisher column in Book would be NULL at times: use a separate table']],
      [['The library owns numbered copies of each book. A copy number is unique only for one book.', 1, 'Copy is a weak entity set: one table that also holds the book key'], ['Several keywords are stored for each book.', 1, 'a multivalued attribute needs its own table']]] },
]
F({
  id: 'db-er-tables', s, tp: 'er', m: 1, w: 2, tpl: 'db.er', tags: ['er-to-relational', 'participation', 'weak-entity', 'cardinality'], basis: ['cse-2018-cs-11', 'cse-2020-cs-14', 'cse-2015-1-cs-41', 'cse-2024-1-cs-10'],
  gen(r) {
    const end = { ap: 'Start with one table for each entity set. Then ask of each relationship: can it be stored as a foreign key that is never NULL? If not, it needs its own table.', con: ['ER to relational mapping', 'Total participation', 'Weak entity set'], pit: ['A 1:N relationship with partial participation on the N side needs its own table when NULL is not allowed. With total participation on the N side it does not.'] }
    if (r.bool(0.45)) {
      const S = r.pick(ERST)
      const c = r.shuffle(S.v.map((o) => r.pick(o)))
      const n = 3 + sum(c.map((x) => x[1]))
      return {
        ...end,
        t: `${S.t} The following facts hold.\n\n${c.map((x) => `- ${x[0]}`).join('\n')}\n\n${ERULE} The minimum number of tables needed is ______.`,
        nat: n,
        st: [['Entity sets', `The strong entity sets ${and(S.base.map((x) => `**${x}**`))} start with one table each: 3 tables.`],
          ['Take the facts one by one', c.map((x) => `- ${x[0].split('. ')[0].replace(/\.$/, '')}: ${x[2]} (${x[1] > 0 ? '+1' : x[1] < 0 ? '−1' : '+0'}).`).join('\n')],
          ['Add up', `$3 ${c.map((x) => (x[1] < 0 ? '- 1' : `+ ${x[1]}`)).join(' ')} = ${n}$ tables.`]],
      }
    }
    for (;;) {
      const nE = r.pick([2, 3, 3])
      const nms = r.pick([['E1', 'E2', 'E3'], ['P', 'Q', 'S'], ['X', 'Y', 'Z'], ['Part', 'Plant', 'City'], ['Shop', 'Item', 'Brand'], ['Club', 'Coach', 'Venue'], ['Crew', 'Ship', 'Port'], ['Film', 'Actor', 'Studio']])
      const ents = nms.slice(0, nE)
      const rels = range(1, nE - 1).map((i) => ({ n: `R${i}`, c: r.pick([['1', 'N'], ['N', '1'], ['M', 'N'], ['1', '1'], ['1', 'N']]), tl: r.bool(), tr: r.bool() }))
      const weak = r.bool(0.7) ? [{ at: r.int(0, nE - 1), n: 'W', r: 'RW' }] : []
      const free = range(0, nE - 1)
      const mv = r.bool(nE === 2 ? 0.7 : 0.4) ? [{ at: r.pick(free), n: 'A' }] : []
      if (rels.filter((q) => q.c.join('') === '11').length > 1 || weak.length + mv.length === 0) continue
      const why = rels.map((q, i) => {
        const [a, b] = [ents[i], ents[i + 1]]
        const c = q.c.join('')
        if (c === 'MN') return [1, 'it is M:N, so it needs its own table, whatever the participation is']
        if (c === '11') return q.tl && q.tr ? [-1, `it is 1:1 with total participation on both sides, so ${a} and ${b} fit into one table`] : q.tl || q.tr ? [0, `it is 1:1 and ${q.tl ? a : b} takes part totally, so the key of ${q.tl ? b : a} goes into the table of ${q.tl ? a : b}`] : [1, 'it is 1:1 but partial on both sides, so a foreign key would be NULL at times on either side: it needs its own table']
        const [N, O, t] = c === '1N' ? [b, a, q.tr] : [a, b, q.tl]
        return t ? [0, `it is 1:N with ${N} on the N side, and ${N} takes part totally, so the key of ${O} goes into the table of ${N}`] : [1, `it is 1:N with ${N} on the N side, but ${N} takes part only partially, so a foreign key in ${N} would be NULL at times: it needs its own table`]
      })
      const n = nE + sum(why.map((x) => x[0])) + weak.length + mv.length
      if (n < 3) continue
      return {
        ...end,
        t: `The figure shows an ER diagram. A double line means total participation. ${rels.map((q, i) => { const [a, b] = [ents[i], ents[i + 1]]; const c = q.c.join(''); return c === 'MN' ? `${q.n} is many-to-many between ${a} and ${b}.` : c === '11' ? `${q.n} is one-to-one between ${a} and ${b}.` : `${q.n} is one-to-many from ${c === '1N' ? a : b} to ${c === '1N' ? b : a}.` }).join(' ')} ${weak.length ? `W is a weak entity set of ${ents[weak[0].at]} with the identifying relationship set RW. ` : ''}${mv.length ? `A is a multivalued attribute of ${ents[mv[0].at]}. ` : ''}The other attributes are not drawn; they are single-valued, never missing, and belong to the entity sets. ${ERULE} The minimum number of tables needed is ______.`,
        nat: n,
        fig: erFig(ents, rels, weak, mv),
        st: [['Entity sets', `${ents.join(', ')} are strong entity sets and start with one table each: ${nE} tables.`],
          ['Relationship sets', rels.map((q, i) => `- ${q.n}: ${why[i][1]} (${why[i][0] > 0 ? '+1' : why[i][0] < 0 ? '−1' : '+0'}).`).join('\n')],
          ['Weak entity set and multivalued attribute', [weak.length ? `- W needs one table. Its key holds the key of ${ents[weak[0].at]}, so RW needs no table (+1).` : '- There is no weak entity set.', mv.length ? `- A is multivalued, so its values go to a separate table with the key of ${ents[mv[0].at]} (+1).` : '- There is no multivalued attribute.'].join('\n')],
          ['Add up', `$${nE} ${why.map((x) => (x[0] < 0 ? '- 1' : `+ ${x[0]}`)).join(' ')} + ${weak.length} + ${mv.length} = ${n}$ tables.`]],
        // Second method: facts with the same key set share a table, so count the different key sets.
        chk: () => {
          const id = Object.fromEntries(ents.map((e) => [e, e]))
          const keys = []
          rels.forEach((q, i) => {
            const one = [q.c[1] === '1' && q.tl && ents[i], q.c[0] === '1' && q.tr && ents[i + 1]].filter(Boolean)
            if (one.length === 2) { const [x, y] = one.map((e) => id[e]); for (const e of ents) if (id[e] === y) id[e] = x } else if (!one.length) keys.push(q.n)
          })
          return new Set([...ents.map((e) => id[e]), ...keys, ...weak.map((w) => w.n), ...mv.map((m) => m.n)]).size
        },
      }
    }
  },
})
pool({
  id: 'db-pool-er', s, tp: 'er', m: 1, w: 1.5, tpl: 'db.er', tags: ['er-model', 'weak-entity', 'cardinality', 'participation'], basis: ['cse-2024-2-cs-10', 'cse-2017-2-cs-17', 'cse-2026-2-cs-5', 'cse-2012-cs-14'],
  stem: 'Which of the following statements about the ER model and database design is/are TRUE?',
  idea: 'Take each term by its definition: key and discriminator, cardinality ratio, participation, and kinds of attributes.',
  items: [
    ['A weak entity set takes part totally in its identifying relationship set.', true, 'A weak entity cannot be identified without its owner, so each one must be linked to an owner.'],
    ['The discriminator (partial key) of a weak entity set alone identifies each of its entities.', false, 'It is unique only among the weak entities of one owner. The owner key is needed as well.'],
    ['The table of a weak entity set contains the primary key of its owner entity set.', true, 'The primary key of the table is the owner key together with the discriminator.'],
    ['An identifying relationship set between a weak entity set and its owner may be many-to-many.', false, 'Each weak entity has exactly one owner, so the relationship set is one-to-many from the owner.'],
    ['A binary many-to-many relationship set needs its own table, even if both participations are total.', true, 'A foreign key column in either entity table could hold only one partner.'],
    ['In a binary one-to-many relationship set, the primary key of the table made for the relationship set is the key of the entity set on the "one" side.', false, 'Each entity on the "many" side occurs at most once, so its key is the primary key.'],
    ['An attribute of a one-to-many relationship set can be moved to the entity set on the "many" side without losing information.', true, 'Each entity on the "many" side takes part in at most one relationship, so the value belongs to it.'],
    ['An attribute of a many-to-many relationship set can always be moved to one of the two entity sets without losing information.', false, 'The value depends on the pair of entities, not on one of them.'],
    ['A derived attribute, such as age computed from date of birth, need not be stored.', true, 'Its value can be computed from stored attributes.'],
    ['Total participation of an entity set E in a relationship set means that each entity of E takes part in at most one relationship.', false, 'It means at least one. "At most one" is a cardinality limit.'],
    ['A multivalued attribute cannot be stored in one atomic column of the table of its entity set.', true, 'First normal form allows only one atomic value in a column, so a separate table is used.'],
    ['An entity set may take part in a relationship set with itself.', true, 'For example, an employee manages employees. The two parts are told apart by role names.'],
    ['A weak entity set cannot take part in any relationship set other than its identifying relationship set.', false, 'It may take part in other relationship sets as well, just like any entity set.'],
    ['A binary one-to-many relationship set can be stored as a foreign key in the table of the entity set on the "many" side.', true, 'Each entity on the "many" side is linked to at most one partner, so one column is enough.'],
    ['In a one-to-one relationship set, every entity of both entity sets must take part in the relationship set.', false, 'One-to-one only says "at most one partner". Taking part at all is a matter of participation.'],
    ['The degree of a relationship set is the number of entity sets that take part in it.', true, 'A binary relationship set has degree 2, and a ternary one has degree 3.'],
  ],
})

/* ── SQL: result of a query ── */
const TH = [
  { T: 'Orders', id: 'oid', g: 'city', gv: ['Pune', 'Delhi', 'Kochi', 'Surat'], c: 'item', cv: ['Pen', 'Book', 'Bag'], n: 'qty', v: [5, 40, 5] },
  { T: 'Employee', id: 'eid', g: 'dept', gv: ['HR', 'IT', 'Sales', 'Legal'], c: 'city', cv: ['Agra', 'Pune', 'Delhi'], n: 'salary', v: [30, 90, 10] },
  { T: 'Innings', id: 'mid', g: 'player', gv: ['Asha', 'Bina', 'Charu', 'Divya'], c: 'venue', cv: ['Mumbai', 'Chennai', 'Nagpur'], n: 'runs', v: [10, 80, 10] },
  { T: 'Loan', id: 'lno', g: 'branch', gv: ['North', 'South', 'East', 'West'], c: 'kind', cv: ['Home', 'Car', 'Study'], n: 'amount', v: [2, 12, 1] },
  { T: 'Trip', id: 'tno', g: 'driver', gv: ['Ravi', 'Sana', 'Tarun', 'Uma'], c: 'route', cv: ['R1', 'R2', 'R3'], n: 'km', v: [20, 120, 20] },
  { T: 'Result', id: 'rno', g: 'subject', gv: ['Maths', 'Physics', 'Biology', 'History'], c: 'section', cv: ['A', 'B', 'C'], n: 'marks', v: [40, 95, 5] },
]
const theme = (r) => {
  const h = r.pick(TH)
  const n = r.int(7, 8)
  const gs = r.sample(h.gv, r.pick([3, 3, 4]))
  const rows = range(1, n).map((i) => [i, r.pick(gs), r.pick(h.cv), h.v[0] + h.v[2] * r.int(0, (h.v[1] - h.v[0]) / h.v[2])])
  return { ...h, rows, gs: gs.filter((g) => rows.some((x) => x[1] === g)), tab: { [h.T]: { cols: [h.id, h.g, h.c, h.n], rows } } }
}
const intro = (h) => `Consider the table \`${h.T}\` with the primary key \`${h.id}\`.\n\n${tbl(h.tab[h.T].cols, h.rows)}`
const cnt = (t, q) => { const x = sqlRun(t, q); return x && x.length }
F({
  id: 'db-sql-group', s, tp: 'sql', m: 2, w: 1.4, tpl: 'db.sqlout', tags: ['group-by', 'having', 'aggregate', 'sql'], basis: ['cse-2017-1-cs-23', 'cse-2012-cs-51', 'cse-2020-cs-13', 'cse-2025-1-cs-45'],
  gen(r) {
    for (;;) {
      const h = theme(r)
      if (h.gs.length < 3) continue
      const lim = h.v[0] + h.v[2] * r.int(1, 2)
      const mid = h.v[0] + h.v[2] * Math.floor(((h.v[1] - h.v[0]) / h.v[2]) / 2)
      const N = (x) => x.map((y) => y[3])
      const H = r.pick([
        { q: `COUNT(*) >= 2 AND AVG(${h.n}) > ${mid}`, f: (x) => x.length >= 2 && mean(N(x)) > mid, c: ['COUNT(*)', `AVG(${h.n})`], v: (x) => [x.length, fx(mean(N(x)), 2)] },
        { q: `COUNT(DISTINCT ${h.c}) >= 2`, f: (x) => uniq(x.map((y) => y[2])).length >= 2, c: [`COUNT(DISTINCT ${h.c})`], v: (x) => [uniq(x.map((y) => y[2])).length] },
        { q: `MAX(${h.n}) - MIN(${h.n}) >= ${h.v[2] * 3}`, f: (x) => Math.max(...N(x)) - Math.min(...N(x)) >= h.v[2] * 3, c: [`MAX(${h.n})`, `MIN(${h.n})`], v: (x) => [Math.max(...N(x)), Math.min(...N(x))] },
        { q: 'COUNT(*) > 1', f: (x) => x.length > 1, c: ['COUNT(*)'], v: (x) => [x.length] },
        { q: `SUM(${h.n}) > 2 * MAX(${h.n})`, f: (x) => sum(N(x)) > 2 * Math.max(...N(x)), c: [`SUM(${h.n})`, `MAX(${h.n})`], v: (x) => [sum(N(x)), Math.max(...N(x))] },
        { q: `COUNT(*) < 3 AND MIN(${h.n}) >= ${lim}`, f: (x) => x.length < 3 && Math.min(...N(x)) >= lim, c: ['COUNT(*)', `MIN(${h.n})`], v: (x) => [x.length, Math.min(...N(x))] },
      ])
      const W = r.pick([null, { q: `${h.n} > ${lim}`, f: (y) => y[3] > lim }, { q: `${h.c} <> '${h.cv[0]}'`, f: (y) => y[2] !== h.cv[0] }])
      const O = r.pick([null, null, { q: `SUM(${h.n})`, f: (x) => sum(N(x)) }, { q: `MAX(${h.n})`, f: (x) => Math.max(...N(x)) }, { q: `MIN(${h.n})`, f: (x) => Math.min(...N(x)) }])
      const kept = W ? h.rows.filter(W.f) : h.rows
      const G = h.gs.map((g) => [g, kept.filter((y) => y[1] === g)]).filter((x) => x[1].length)
      const ok = G.filter((x) => H.f(x[1]))
      const naive = h.gs.filter((g) => H.f(h.rows.filter((y) => y[1] === g)))
      if (G.length < 3 || !ok.length || ok.length === G.length || (W && kept.length === h.rows.length) || (O && ok.length < 2)) continue
      if (W && !O && naive.length === ok.length && r.bool(0.8)) continue
      const body = `FROM ${h.T}${W ? `\n@WHERE ${W.q}` : ''}\n@GROUP BY ${h.g}\n@HAVING ${H.q}`
      const q = O ? `SELECT SUM(X.val)\nFROM (SELECT ${h.g}, ${O.q} AS val\n      ${body.replace(/@/g, '      ')}) AS X;` : `SELECT ${h.g}${r.bool() ? `, SUM(${h.n})` : ', COUNT(*)'}\n${body.replace(/@/g, '')};`
      const ans = O ? sum(ok.map((x) => O.f(x[1]))) : ok.length
      return {
        t: `${intro(h)}\n\nThe following SQL query is run on this table.\n\n${sq(q)}\n\n${O ? 'The value returned by the query is ______.' : 'The number of rows returned by the query is ______.'}`,
        nat: ans,
        ap: 'Follow the order of evaluation: WHERE removes rows, GROUP BY forms groups, HAVING removes groups, and only then SELECT is computed.',
        con: ['GROUP BY and HAVING', 'Order of evaluation in SQL', 'Aggregate functions'],
        st: [
          W ? ['WHERE', `Only the rows with \`${W.q}\` stay: ${h.id} ${and(kept.map((y) => y[0]))} (${kept.length} of ${h.rows.length} rows).`] : ['WHERE', `There is no WHERE clause, so all ${h.rows.length} rows go on to the grouping.`],
          ['GROUP BY and HAVING', `HAVING keeps a group if \`${H.q}\`.\n\n${tbl([h.g, `${h.n} values`, ...H.c, ...(O ? [O.q] : []), 'Kept?'], G.map(([g, x]) => [g, N(x).join(', '), ...H.v(x), ...(O ? [O.f(x)] : []), H.f(x) ? 'yes' : 'no']))}`],
          O ? ['Outer query', `Add ${O.q} over the kept groups: $${ok.map((x) => O.f(x[1])).join(' + ')} = ${ans}$.`] : ['Count the rows', `One row is returned for each kept group: ${and(ok.map((x) => x[0]))}. That is **${ans}**.`],
        ],
        pit: [W ? 'WHERE works on rows before the groups are formed. Computing the aggregates over all rows gives wrong groups.' : 'HAVING works on whole groups, not on single rows.'],
        chk: () => { const x = sqlRun(h.tab, q); return !x ? ans : O ? x[0][0] : x.length },
      }
    }
  },
})
F({
  id: 'db-sql-corr', s, tp: 'sql', m: 2, w: 1.3, lv: 3, tpl: 'db.sqlout', tags: ['correlated-subquery', 'nested-query', 'sql', 'aggregate'], basis: ['cse-2022-cs-46', 'cse-2015-1-cs-27', 'cse-2011-cs-46', 'cse-2025-1-cs-45'],
  gen(r) {
    for (;;) {
      const h = theme(r)
      const t = h.T
      const same = (a) => h.rows.filter((b) => b[1] === a[1])
      const V = r.pick([
        { q: `A.${h.n} > (SELECT AVG(B.${h.n})\n           FROM ${t} B\n           WHERE B.${h.g} = A.${h.g})`, f: (a) => a[3] > mean(same(a).map((b) => b[3])), w: (a) => `average of ${a[1]} is ${fx(mean(same(a).map((b) => b[3])))}`, m: `The inner query gives the average ${h.n} in the same ${h.g} as row A.` },
        { q: `NOT EXISTS (SELECT *\n                  FROM ${t} B\n                  WHERE B.${h.g} = A.${h.g}\n                    AND B.${h.n} > A.${h.n})`, f: (a) => !same(a).some((b) => b[3] > a[3]), w: (a) => `largest value in ${a[1]} is ${Math.max(...same(a).map((b) => b[3]))}`, m: `Row A is kept when no row of the same ${h.g} has a larger ${h.n}. Ties are all kept.` },
        { q: `(SELECT COUNT(DISTINCT B.${h.n})\n       FROM ${t} B\n       WHERE B.${h.n} > A.${h.n}) = 1`, f: (a) => uniq(h.rows.filter((b) => b[3] > a[3]).map((b) => b[3])).length === 1, w: (a) => `${uniq(h.rows.filter((b) => b[3] > a[3]).map((b) => b[3])).length} different larger values`, m: `Row A is kept when exactly one different value of ${h.n} is larger. So these are the rows with the second largest value.` },
        { q: `(SELECT COUNT(*)\n       FROM ${t} B\n       WHERE B.${h.n} > A.${h.n}) < 3`, f: (a) => h.rows.filter((b) => b[3] > a[3]).length < 3, w: (a) => `${pl(h.rows.filter((b) => b[3] > a[3]).length, 'row')} with a larger value`, m: `Row A is kept when fewer than 3 rows have a larger ${h.n}. Rows are counted, not different values.` },
        { q: `EXISTS (SELECT *\n              FROM ${t} B\n              WHERE B.${h.c} = A.${h.c}\n                AND B.${h.g} <> A.${h.g}\n                AND B.${h.n} < A.${h.n})`, f: (a) => h.rows.some((b) => b[2] === a[2] && b[1] !== a[1] && b[3] < a[3]), w: (a) => { const b = h.rows.find((x) => x[2] === a[2] && x[1] !== a[1] && x[3] < a[3]); return b ? `row ${b[0]} fits` : 'no row fits' }, m: `Row A is kept when some row with the same ${h.c}, a different ${h.g} and a smaller ${h.n} exists.` },
        { q: `(SELECT COUNT(DISTINCT B.${h.c})\n       FROM ${t} B\n       WHERE B.${h.g} = A.${h.g}) >= 2\n  AND A.${h.n} > (SELECT MIN(C.${h.n})\n                 FROM ${t} C\n                 WHERE C.${h.g} = A.${h.g})`, f: (a) => uniq(same(a).map((b) => b[2])).length >= 2 && a[3] > Math.min(...same(a).map((b) => b[3])), w: (a) => `${pl(uniq(same(a).map((b) => b[2])).length, `${h.c} value`)} in ${a[1]}, minimum ${Math.min(...same(a).map((b) => b[3]))}`, m: `Row A is kept when its ${h.g} has at least two different ${h.c} values and A is above the minimum of its ${h.g}.` },
      ])
      const ok = h.rows.filter(V.f)
      if (ok.length < 1 || ok.length > 6 || ok.length === h.rows.length) continue
      const kind = r.pick(['rows', 'rows', 'sum', 'dist'])
      const nd = uniq(ok.map((a) => a[1])).length
      if ((kind === 'dist' && (nd === ok.length || nd < 2)) || (kind === 'sum' && ok.length < 2)) continue
      const q = `SELECT ${{ rows: `A.${h.id}`, sum: `SUM(A.${h.n})`, dist: `DISTINCT A.${h.g}` }[kind]}\nFROM ${t} A\nWHERE ${V.q};`
      const ans = { rows: ok.length, sum: sum(ok.map((a) => a[3])), dist: nd }[kind]
      return {
        t: `${intro(h)}\n\nThe following SQL query is run on this table.\n\n${sq(q)}\n\n${kind === 'sum' ? 'The value returned by the query is ______.' : 'The number of rows returned by the query is ______.'}`,
        nat: ans,
        ap: 'The subquery uses a column of the outer row, so it is evaluated once for each outer row. Go through the rows and test the condition.',
        con: ['Correlated subquery', 'Nested query', 'Aggregate functions'],
        st: [['Say what the condition means', V.m],
          ['Test each row', tbl([h.id, h.g, h.c, h.n, 'Inner query', 'Kept?'], h.rows.map((a) => [...a, V.w(a), V.f(a) ? 'yes' : 'no']))],
          ['Result', kind === 'rows' ? `The kept rows have ${h.id} ${and(ok.map((a) => a[0]))}. That is **${ans}** ${ans === 1 ? 'row' : 'rows'}.` : kind === 'sum' ? `$${ok.map((a) => a[3]).join(' + ')} = ${ans}$.` : `The kept rows have the ${h.g} values ${and(ok.map((a) => a[1]))}. DISTINCT leaves ${and(uniq(ok.map((a) => a[1])))}: **${ans}** rows.`]],
        pit: ['The inner query changes with the outer row. Evaluating it only once for the whole table gives a wrong result.'],
        chk: () => { const x = sqlRun(h.tab, q); return !x ? ans : kind === 'sum' ? x[0][0] : x.length },
      }
    }
  },
})
F({
  id: 'db-sql-null', s, tp: 'sql', m: 1, w: 0.9, tpl: 'db.sqlout', tags: ['outer-join', 'null', 'three-valued-logic', 'sql'], basis: ['cse-2015-1-cs-27', 'cse-2020-cs-13', 'cse-2023-cs-51'],
  gen(r) {
    for (;;) {
      const [A, B, a, b, n, nm] = r.pick([['Dept', 'Emp', 'dno', 'eid', 'bonus', ['HR', 'IT', 'Law', 'Lab', 'Ops']], ['Hostel', 'Student', 'hid', 'sid', 'marks', ['Ganga', 'Yamuna', 'Kaveri', 'Tapti', 'Betwa']], ['Team', 'Player', 'tid', 'pid', 'goals', ['Reds', 'Blues', 'Lions', 'Kites', 'Hawks']], ['Shelf', 'Book', 'shno', 'bid', 'price', ['Top', 'Left', 'Right', 'Low', 'Back']]])
      const nA = r.int(4, 5)
      const nB = r.int(5, 7)
      const RA = range(1, nA).map((i) => [i * 10, nm[i - 1]])
      const RB = range(1, nB).map((i) => [i, r.bool(0.2) ? null : r.int(1, nA) * 10, r.bool(0.3) ? null : r.int(1, 6) * 5])
      if (!RB.some((x) => x[1] === null) || RB.filter((x) => x[2] === null).length < 1) continue
      const tab = { [A]: { cols: [a, 'name'], rows: RA }, [B]: { cols: [b, a, n], rows: RB } }
      const hit = (x) => RB.filter((y) => y[1] === x[0])
      const lj = RA.flatMap((x) => (hit(x).length ? hit(x).map((y) => [x, y]) : [[x, null]]))
      const lonely = RA.filter((x) => !hit(x).length)
      const c = r.pick([5, 10, 15, 20])
      const L = `The left outer join keeps every row of ${A}. ${lonely.length ? `${and(lonely.map((x) => x[1]))} ${lonely.length > 1 ? 'have' : 'has'} no partner in ${B} and ${lonely.length > 1 ? 'get' : 'gets'} one row filled with NULL.` : `Here every row has a partner in ${B}.`} Rows of ${B} with a NULL ${a} match nothing.`
      const V = r.pick([
        { val: 1, q: `SELECT COUNT(${B}.${n})\nFROM ${A} LEFT OUTER JOIN ${B} ON ${A}.${a} = ${B}.${a};`, ans: lj.filter((x) => x[1] && x[1][2] !== null).length, e: [L, `The join has ${lj.length} rows. COUNT(${n}) skips the rows where ${n} is NULL, both the filled ones and the stored ones. COUNT(*) would give ${lj.length}.`] },
        { val: 1, q: `SELECT COUNT(*)\nFROM ${A} LEFT OUTER JOIN ${B} ON ${A}.${a} = ${B}.${a};`, ans: lj.length, e: [L, `The matches give ${sum(RA.map((x) => hit(x).length))} rows and the rows without a partner give ${lonely.length}. COUNT(*) counts all rows, also those with NULL.`] },
        { q: `SELECT *\nFROM ${A} LEFT OUTER JOIN ${B}\n     ON ${A}.${a} = ${B}.${a} AND ${B}.${n} > ${c};`, ans: sum(RA.map((x) => Math.max(1, hit(x).filter((y) => y[2] !== null && y[2] > c).length))), e: [`The condition \`${n} > ${c}\` is part of ON. It decides which pairs match, but it removes no row of ${A}. A NULL ${n} does not satisfy it.`, RA.map((x) => { const m = hit(x).filter((y) => y[2] !== null && y[2] > c).length; return `- ${x[1]}: ${m} matching ${m === 1 ? 'row' : 'rows'}${m ? '' : ', so one row with NULL'}` }).join('\n')] },
        { q: `SELECT *\nFROM ${A} LEFT OUTER JOIN ${B} ON ${A}.${a} = ${B}.${a}\nWHERE ${B}.${n} > ${c};`, ans: lj.filter((x) => x[1] && x[1][2] !== null && x[1][2] > c).length, e: [L, `WHERE is applied after the join. For a NULL ${n}, the test \`${n} > ${c}\` is UNKNOWN and the row is dropped. So the outer join gives no extra rows here.`] },
        { q: `SELECT *\nFROM ${B}\nWHERE ${n} > ${c} OR ${n} <= ${c};`, ans: RB.filter((y) => y[2] !== null).length, e: [`For a stored number, one of the two tests is TRUE. For NULL both tests are UNKNOWN, and UNKNOWN OR UNKNOWN is UNKNOWN.`, `WHERE keeps only TRUE. ${B} has ${nB} rows and ${RB.filter((y) => y[2] === null).length} of them have a NULL ${n}.`] },
        { q: `SELECT *\nFROM ${A}\nWHERE ${a} NOT IN (SELECT ${a} FROM ${B});`, ans: 0, e: [`The subquery returns a NULL, because a row of ${B} has a NULL ${a}.`, `For a ${a} that is not in ${B}, the test contains \`${a} <> NULL\`, which is UNKNOWN. So NOT IN is UNKNOWN or FALSE for every row, and nothing is returned.`] },
        { q: `SELECT *\nFROM ${A}\nWHERE NOT EXISTS (SELECT * FROM ${B} WHERE ${B}.${a} = ${A}.${a});`, ans: lonely.length, e: [`For a row of ${B} with a NULL ${a}, the test \`${B}.${a} = ${A}.${a}\` is UNKNOWN, so that row is never in the subquery result.`, `NOT EXISTS is TRUE for the rows of ${A} without a partner: ${lonely.length ? and(lonely.map((x) => x[1])) : 'none'}.`] },
        { val: 1, q: `SELECT AVG(${n})\nFROM ${B};`, ans: mean(RB.filter((y) => y[2] !== null).map((y) => y[2])), e: [`AVG ignores NULL: it is the sum of the stored values divided by the number of stored values, not by the number of rows.`, `$(${RB.filter((y) => y[2] !== null).map((y) => y[2]).join(' + ')}) / ${RB.filter((y) => y[2] !== null).length}$`] },
      ])
      if (!Number.isInteger(V.ans) || (V.ans === 0 && !/NOT IN/.test(V.q)) || (/NOT IN|NOT EXISTS/.test(V.q) && !lonely.length)) continue
      return {
        t: `Consider the following instances of the tables \`${A}\` and \`${B}\`. The primary keys are \`${a}\` in \`${A}\` and \`${b}\` in \`${B}\`.\n\n${shows(tab)}\n\n${sq(V.q)}\n\n${V.val ? 'The value returned by this SQL query is ______.' : 'The number of rows returned by this SQL query is ______.'}`,
        nat: V.ans,
        ap: 'A comparison with NULL is UNKNOWN. WHERE and ON accept only TRUE, and aggregate functions other than COUNT(*) skip NULL values.',
        con: ['Outer join', 'NULL and three-valued logic', 'COUNT and AVG with NULL'],
        st: [['How NULL acts here', V.e[0]], ['Evaluate', V.e[1]], ['Result', `The query gives **${V.ans}**.`]],
        pit: ['NULL is not zero and not equal to anything, not even to another NULL.'],
        chk: () => { const x = sqlRun(tab, V.q); return !x ? V.ans : V.val ? x[0][0] : x.length },
      }
    }
  },
})

/* ── One small world for division, "only" and "no" queries ── */
const WORLDS = [
  { S: 'Student', sid: 'sid', C: 'Course', cid: 'cid', d: 'dept', v: 'CS', E: 'Enrol', who: 'students', verb: 'enrolled in', neg: 'did not enrol in', kind: 'CS course', th: 'course' },
  { S: 'Supplier', sid: 'sno', C: 'Part', cid: 'pno', d: 'colour', v: 'red', E: 'Supply', who: 'suppliers', verb: 'supplied', neg: 'did not supply', kind: 'red part', th: 'part' },
  { S: 'Customer', sid: 'cno', C: 'Item', cid: 'ino', d: 'brand', v: 'Acme', E: 'Buys', who: 'customers', verb: 'bought', neg: 'did not buy', kind: 'Acme item', th: 'item' },
  { S: 'Player', sid: 'pid', C: 'Ground', cid: 'gid', d: 'city', v: 'Pune', E: 'Plays', who: 'players', verb: 'played on', neg: 'did not play on', kind: 'Pune ground', th: 'ground' },
  { S: 'Reader', sid: 'rid', C: 'Book', cid: 'bid', d: 'lang', v: 'Hindi', E: 'Borrow', who: 'readers', verb: 'borrowed', neg: 'did not borrow', kind: 'Hindi book', th: 'book' },
  { S: 'Doctor', sid: 'did', C: 'Ward', cid: 'wid', d: 'wing', v: 'East', E: 'Visits', who: 'doctors', verb: 'visited', neg: 'did not visit', kind: 'East wing ward', th: 'ward' },
]
/** Instances over ids: C rows are [cid, dept] with dept D or O; at least one D course. */
const INST = (() => {
  const r = rng(hash('db2-world'))
  return range(1, 90).map(() => {
    const S = range(1, r.int(1, 4))
    const C = range(1, r.int(1, 4)).map((c, i) => [c, i === 0 || r.bool(0.55) ? 'D' : 'O'])
    const p = r.pick([0.4, 0.6, 0.8])
    return { S, C, E: S.flatMap((x) => C.filter(() => r.bool(p)).map((c) => [x, c[0]])) }
  })
})()
const sp = (x) => (x[0] === ',' ? x : ` ${x}`)
const mineOf = (w, x) => new Set(w.E.filter((e) => e[0] === x).map((e) => e[1]))
/** Meanings: a test for one student id in an instance. */
const GOAL = {
  all: [(W) => `${W.verb} every ${W.kind}`, (w, x) => w.C.every((c) => c[1] !== 'D' || mineOf(w, x).has(c[0]))],
  some: [(W) => `${W.verb} at least one ${W.kind}`, (w, x) => w.C.some((c) => c[1] === 'D' && mineOf(w, x).has(c[0]))],
  no: [(W) => `${W.verb} no ${W.kind}`, (w, x) => !w.C.some((c) => c[1] === 'D' && mineOf(w, x).has(c[0]))],
  only: [(W) => `${W.verb} no ${W.th} other than ${W.kind}s (this includes those who ${W.verb} nothing)`, (w, x) => !w.C.some((c) => c[1] !== 'D' && mineOf(w, x).has(c[0]))],
  other: [(W) => `${W.verb} at least one ${W.th} that is not a ${W.kind}`.replace('a Acme', 'an Acme').replace('a East', 'an East'), (w, x) => w.C.some((c) => c[1] !== 'D' && mineOf(w, x).has(c[0]))],
  notall: [(W) => `, for at least one ${W.kind}, ${W.neg} it`, (w, x) => w.C.some((c) => c[1] === 'D' && !mineOf(w, x).has(c[0]))],
  every: [(W) => `${W.verb} every ${W.th} in the database`, (w, x) => w.C.every((c) => mineOf(w, x).has(c[0]))],
}
const sigOf = (f) => INST.map((w) => w.S.filter((x) => f(w, x)).join('')).join('|')
const GSIG = Object.fromEntries(Object.entries(GOAL).map(([g, x]) => [g, sigOf(x[1])]))
const schemaW = (W) => `\`${W.S}(${W.sid}, name)\`, \`${W.C}(${W.cid}, ${W.d})\` and \`${W.E}(${W.sid}, ${W.cid})\``
const introW = (W) => `Consider the relational schemas ${schemaW(W)}. The primary keys are \`${W.sid}\`, \`${W.cid}\` and \`(${W.sid}, ${W.cid})\` in this order. \`${W.E}.${W.sid}\` and \`${W.E}.${W.cid}\` are foreign keys to \`${W.S}\` and \`${W.C}\`. A tuple of \`${W.E}\` means that ${W.who.replace(/s$/, '')} \`${W.sid}\` ${W.verb} ${W.th} \`${W.cid}\`. No value is NULL. At least one \`${W.C}\` tuple has ${W.d} = '${W.v}'; we call each such tuple "${W.kind}".`
/* SQL conditions on S.sid: [meaning or null, SQL, what it really returns] */
const DIVQ = [
  ['all', (W) => `NOT EXISTS (\n  SELECT ${W.cid} FROM ${W.C} WHERE ${W.d} = '${W.v}'\n  EXCEPT\n  SELECT E.${W.cid} FROM ${W.E} E WHERE E.${W.sid} = S.${W.sid})`],
  ['all', (W) => `NOT EXISTS (\n  SELECT * FROM ${W.C} C\n  WHERE C.${W.d} = '${W.v}' AND NOT EXISTS (\n    SELECT * FROM ${W.E} E\n    WHERE E.${W.cid} = C.${W.cid} AND E.${W.sid} = S.${W.sid}))`],
  ['all', (W) => `NOT EXISTS (\n  SELECT * FROM ${W.C} C\n  WHERE C.${W.d} = '${W.v}' AND C.${W.cid} NOT IN (\n    SELECT E.${W.cid} FROM ${W.E} E\n    WHERE E.${W.sid} = S.${W.sid}))`],
  ['all', (W) => `(SELECT COUNT(*) FROM ${W.C} WHERE ${W.d} = '${W.v}') =\n  (SELECT COUNT(*) FROM ${W.E} E, ${W.C} C\n   WHERE E.${W.cid} = C.${W.cid} AND C.${W.d} = '${W.v}'\n     AND E.${W.sid} = S.${W.sid})`],
  ['all', (W) => `S.${W.sid} IN (\n  SELECT E.${W.sid} FROM ${W.E} E, ${W.C} C\n  WHERE E.${W.cid} = C.${W.cid} AND C.${W.d} = '${W.v}'\n  GROUP BY E.${W.sid}\n  HAVING COUNT(*) = (SELECT COUNT(*) FROM ${W.C}\n                     WHERE ${W.d} = '${W.v}'))`],
  ['some', (W) => `S.${W.sid} IN (\n  SELECT E.${W.sid} FROM ${W.E} E, ${W.C} C\n  WHERE E.${W.cid} = C.${W.cid} AND C.${W.d} = '${W.v}')`],
  ['some', (W) => `EXISTS (\n  SELECT * FROM ${W.E} E\n  WHERE E.${W.sid} = S.${W.sid} AND E.${W.cid} IN (\n    SELECT ${W.cid} FROM ${W.C} WHERE ${W.d} = '${W.v}'))`],
  ['no', (W) => `S.${W.sid} NOT IN (\n  SELECT E.${W.sid} FROM ${W.E} E, ${W.C} C\n  WHERE E.${W.cid} = C.${W.cid} AND C.${W.d} = '${W.v}')`],
  ['no', (W) => `NOT EXISTS (\n  SELECT * FROM ${W.E} E, ${W.C} C\n  WHERE E.${W.sid} = S.${W.sid} AND E.${W.cid} = C.${W.cid}\n    AND C.${W.d} = '${W.v}')`],
  ['only', (W) => `NOT EXISTS (\n  SELECT E.${W.cid} FROM ${W.E} E WHERE E.${W.sid} = S.${W.sid}\n  EXCEPT\n  SELECT ${W.cid} FROM ${W.C} WHERE ${W.d} = '${W.v}')`],
  ['only', (W) => `S.${W.sid} NOT IN (\n  SELECT E.${W.sid} FROM ${W.E} E, ${W.C} C\n  WHERE E.${W.cid} = C.${W.cid} AND C.${W.d} <> '${W.v}')`],
  ['only', (W) => `NOT EXISTS (\n  SELECT * FROM ${W.E} E\n  WHERE E.${W.sid} = S.${W.sid} AND E.${W.cid} NOT IN (\n    SELECT ${W.cid} FROM ${W.C} WHERE ${W.d} = '${W.v}'))`],
  ['other', (W) => `S.${W.sid} IN (\n  SELECT E.${W.sid} FROM ${W.E} E, ${W.C} C\n  WHERE E.${W.cid} = C.${W.cid} AND C.${W.d} <> '${W.v}')`],
  ['notall', (W) => `EXISTS (\n  SELECT ${W.cid} FROM ${W.C} WHERE ${W.d} = '${W.v}'\n  EXCEPT\n  SELECT E.${W.cid} FROM ${W.E} E WHERE E.${W.sid} = S.${W.sid})`],
  ['notall', (W) => `EXISTS (\n  SELECT * FROM ${W.C} C\n  WHERE C.${W.d} = '${W.v}' AND NOT EXISTS (\n    SELECT * FROM ${W.E} E\n    WHERE E.${W.cid} = C.${W.cid} AND E.${W.sid} = S.${W.sid}))`],
  ['every', (W) => `NOT EXISTS (\n  SELECT * FROM ${W.C} C\n  WHERE NOT EXISTS (\n    SELECT * FROM ${W.E} E\n    WHERE E.${W.cid} = C.${W.cid} AND E.${W.sid} = S.${W.sid}))`],
  [null, (W) => `NOT EXISTS (\n  SELECT * FROM ${W.C} C\n  WHERE C.${W.d} = '${W.v}' AND NOT EXISTS (\n    SELECT * FROM ${W.E} E WHERE E.${W.cid} = C.${W.cid}))`, (W) => `The inner query is not linked to S.${W.sid}. So the condition is the same for all ${W.who}: either all of them are returned or none.`],
  [null, (W) => `(SELECT COUNT(*) FROM ${W.C} WHERE ${W.d} = '${W.v}') =\n  (SELECT COUNT(*) FROM ${W.E} E WHERE E.${W.sid} = S.${W.sid})`, (W) => `It compares only two numbers. Someone who ${W.verb} as many ${W.th}s as there are ${W.kind}s is returned, even if these are other ${W.th}s.`],
]
const sqlCache = new Map()
/** Result of a condition on all instances, by the SQL engine. */
function sqlSig(cond) {
  if (!DB) return null
  if (!sqlCache.has(cond)) {
    const W = WORLDS[0]
    const d = new DB(':memory:')
    d.exec(`CREATE TABLE ${W.S} (${W.sid}, name); CREATE TABLE ${W.C} (${W.cid}, ${W.d}); CREATE TABLE ${W.E} (${W.sid}, ${W.cid})`)
    const q = d.prepare(`SELECT S.${W.sid} AS x FROM ${W.S} S WHERE ${cond} ORDER BY 1`)
    sqlCache.set(cond, INST.map((w) => {
      d.exec(`DELETE FROM ${W.S}; DELETE FROM ${W.C}; DELETE FROM ${W.E}`)
      for (const x of w.S) d.exec(`INSERT INTO ${W.S} VALUES (${x}, 'n')`)
      for (const c of w.C) d.exec(`INSERT INTO ${W.C} VALUES (${c[0]}, '${c[1] === 'D' ? W.v : 'zz'}')`)
      for (const e of w.E) d.exec(`INSERT INTO ${W.E} VALUES (${e[0]}, ${e[1]})`)
      return q.all().map((o) => o.x).join('')
    }).join('|'))
    d.close()
  }
  return sqlCache.get(cond)
}
const FORALL = { all: 'There must be no such object that is missing. So look for "NOT EXISTS (wanted objects EXCEPT own objects)" or an equal count.', only: 'Everything the person has must be of this kind. So look for "NOT EXISTS (own objects that are not of this kind)".', no: 'The person must not have any object of this kind. So look for "NOT EXISTS" or "NOT IN" over the own objects of this kind.', notall: 'At least one object of this kind must be missing. This is the negation of "every": look for "EXISTS (wanted objects EXCEPT own objects)".', some: 'One own object of this kind is enough: look for "EXISTS" or "IN".' }
F({
  id: 'db-sqlmean-div', s, tp: 'sql', m: 2, w: 1.5, lv: 3, tpl: 'db.sqlmean', tags: ['relational-division', 'not-exists', 'correlated-subquery', 'sql'], basis: ['cse-2025-2-cs-44', 'cse-2021-2-cs-31', 'cse-2014-3-cs-54', 'cse-2018-cs-12'],
  gen(r) {
    const W = r.pick(WORLDS)
    const g = r.pick(['all', 'all', 'all', 'only', 'no', 'notall'])
    const good = DIVQ.filter((q) => q[0] === g)
    const nT = r.int(1, Math.min(3, good.length))
    // Wrong options have different meanings.
    const bad = []
    for (const q of r.shuffle(DIVQ.filter((x) => x[0] !== g))) if (bad.length < 4 - nT && !bad.some((b) => b[0] && b[0] === q[0])) bad.push(q)
    const Q = [...r.sample(good, nT), ...bad]
    const txt = (q) => sq(`SELECT S.${W.sid} FROM ${W.S} S\nWHERE ${q[1](W)};`)
    const says = (q) => (q[0] ? `It returns the ${W.who} who${sp(GOAL[q[0]][0](W))}.` : q[2](W))
    return {
      t: `${introW(W)}\n\nWhich of the following SQL queries return(s) exactly the \`${W.sid}\` values of the ${W.who} who${sp(GOAL[g][0](W))}, on every instance?`,
      msq: Q.map((q) => [txt(q), q[0] === g, says(q)]),
      ap: 'SQL has no "for all". Rewrite the condition with NOT EXISTS, a set difference or a count, and then read each query as an English sentence about one outer row.',
      con: ['Relational division', 'NOT EXISTS', 'Correlated subquery'],
      st: [['Rewrite the condition', `For one row S, the condition is: S${sp(GOAL[g][0](W))}. ${FORALL[g]}`],
        ['Read the queries', Q.map((q) => `- The query with \`${q[1](W).split('\n').slice(0, 2).join(' ').replace(/\s+/g, ' ').trim()} …\`: ${says(q)}`).join('\n')],
        ['Compare', `${cap(['', 'one query has', 'two queries have', 'three queries have'][nT])} the wanted meaning. For a wrong query, a small instance with two ${W.who} and two or three ${W.th}s shows the difference.`]],
      pit: ['"EXCEPT" is not symmetric. Swapping its two sides turns "has all of them" into "has nothing else".'],
      chk: () => !DB || Q.every((q) => (sqlSig(q[1](WORLDS[0])) === GSIG[g]) === (q[0] === g) && (!q[0] || sqlSig(q[1](WORLDS[0])) === GSIG[q[0]])),
    }
  },
})

/* ── ALL and ANY ── */
const EMPS = (() => {
  const r = rng(hash('db2-emp'))
  return range(1, 160).map(() => range(1, r.int(1, 6)).map((i) => ({ id: i, d: i === 1 ? 'X' : r.pick(['X', 'Y', 'Z']), v: r.int(1, 5) })))
})()
const TA = [
  { T: 'Emp', id: 'eid', d: 'dept', v: 'sal', X: 'HR', x: 50000, who: 'employees', gs: 'departments', g1: 'department', more: 'earn more than', less: 'earn less than', amt: 'salary', in: 'of the HR department' },
  { T: 'Runner', id: 'rid', d: 'club', v: 'points', X: 'Swift', x: 40, who: 'runners', gs: 'clubs', g1: 'club', more: 'have more points than', less: 'have fewer points than', amt: 'points value', in: 'of the Swift club' },
  { T: 'Plant', id: 'pno', d: 'state', v: 'output', X: 'Goa', x: 300, who: 'plants', gs: 'states', g1: 'state', more: 'have a larger output than', less: 'have a smaller output than', amt: 'output', in: 'of the state Goa' },
  { T: 'House', id: 'hno', d: 'area', v: 'rent', X: 'Baner', x: 9000, who: 'houses', gs: 'areas', g1: 'area', more: 'have a higher rent than', less: 'have a lower rent than', amt: 'rent', in: 'of the area Baner' },
]
const all = (a, p) => a.every(p)
const any = (a, p) => a.some(p)
const one = (h) => h.who.replace(/s$/, '')
/* [SQL condition, meaning after "the employees who", query by ALL/ANY, meaning by another route] */
const ROWQ = [
  [(h) => `A.${h.v} > ALL (SELECT B.${h.v} FROM ${h.T} B\n                 WHERE B.${h.d} = '${h.X}')`, (h) => `${h.more} every ${one(h)} ${h.in}`, (a, t) => all(t.filter((b) => b.d === 'X'), (b) => a.v > b.v), (a, t) => a.v > Math.max(...t.filter((b) => b.d === 'X').map((b) => b.v))],
  [(h) => `A.${h.v} > ANY (SELECT B.${h.v} FROM ${h.T} B\n                 WHERE B.${h.d} = '${h.X}')`, (h) => `${h.more} at least one ${one(h)} ${h.in}`, (a, t) => any(t.filter((b) => b.d === 'X'), (b) => a.v > b.v), (a, t) => a.v > Math.min(...t.filter((b) => b.d === 'X').map((b) => b.v))],
  [(h) => `A.${h.v} < ALL (SELECT B.${h.v} FROM ${h.T} B\n                 WHERE B.${h.d} = '${h.X}')`, (h) => `${h.less} every ${one(h)} ${h.in}`, (a, t) => all(t.filter((b) => b.d === 'X'), (b) => a.v < b.v), (a, t) => a.v < Math.min(...t.filter((b) => b.d === 'X').map((b) => b.v))],
  [(h) => `A.${h.v} < ANY (SELECT B.${h.v} FROM ${h.T} B\n                 WHERE B.${h.d} = '${h.X}')`, (h) => `${h.less} at least one ${one(h)} ${h.in}`, (a, t) => any(t.filter((b) => b.d === 'X'), (b) => a.v < b.v), (a, t) => a.v < Math.max(...t.filter((b) => b.d === 'X').map((b) => b.v))],
  [(h) => `A.${h.v} >= ALL (SELECT B.${h.v} FROM ${h.T} B\n                  WHERE B.${h.d} = A.${h.d})`, (h) => `have the highest ${h.amt} in their own ${h.g1} (with ties)`, (a, t) => all(t.filter((b) => b.d === a.d), (b) => a.v >= b.v), (a, t) => !t.some((b) => b.d === a.d && b.v > a.v)],
  [(h) => `A.${h.v} > ANY (SELECT B.${h.v} FROM ${h.T} B\n                 WHERE B.${h.d} = A.${h.d})`, (h) => `do not have the lowest ${h.amt} in their own ${h.g1}`, (a, t) => any(t.filter((b) => b.d === a.d), (b) => a.v > b.v), (a, t) => a.v !== Math.min(...t.filter((b) => b.d === a.d).map((b) => b.v))],
  [(h) => `A.${h.v} < ANY (SELECT B.${h.v} FROM ${h.T} B\n                 WHERE B.${h.d} = A.${h.d})`, (h) => `do not have the highest ${h.amt} in their own ${h.g1}`, (a, t) => any(t.filter((b) => b.d === a.d), (b) => a.v < b.v), (a, t) => a.v !== Math.max(...t.filter((b) => b.d === a.d).map((b) => b.v))],
  [(h) => `A.${h.v} > ALL (SELECT B.${h.v} FROM ${h.T} B\n                 WHERE B.${h.d} <> A.${h.d})`, (h) => `${h.more} every ${one(h)} of all other ${h.gs}`, (a, t) => all(t.filter((b) => b.d !== a.d), (b) => a.v > b.v), (a, t) => !t.some((b) => b.d !== a.d && b.v >= a.v)],
  [(h) => `A.${h.v} <> ALL (SELECT B.${h.v} FROM ${h.T} B\n                  WHERE B.${h.d} = '${h.X}')`, (h) => `have a ${h.amt} that no ${one(h)} ${h.in} has`, (a, t) => all(t.filter((b) => b.d === 'X'), (b) => a.v !== b.v), (a, t) => !new Set(t.filter((b) => b.d === 'X').map((b) => b.v)).has(a.v)],
  [(h) => `A.${h.v} >= ALL (SELECT B.${h.v} FROM ${h.T} B)`, (h) => `have the highest ${h.amt} in the whole table (with ties)`, (a, t) => all(t, (b) => a.v >= b.v), (a, t) => a.v === Math.max(...t.map((b) => b.v))],
]
const col = (t, d) => t.filter((b) => b.d === d).map((b) => b.v)
const avg = (t, d) => mean(col(t, d))
const DEPQ = [
  [(h) => `SELECT DISTINCT A.${h.d} FROM ${h.T} A\nWHERE ${h.x} < ALL (SELECT B.${h.v} FROM ${h.T} B\n                   WHERE B.${h.d} = A.${h.d});`, (h) => `every ${one(h)} has a ${h.amt} above ${h.x}`, (d, t) => all(col(t, d), (v) => v > 2), (d, t) => Math.min(...col(t, d)) > 2],
  [(h) => `SELECT DISTINCT A.${h.d} FROM ${h.T} A\nWHERE A.${h.d} NOT IN (SELECT B.${h.d} FROM ${h.T} B\n                     WHERE B.${h.v} <= ${h.x});`, (h) => `every ${one(h)} has a ${h.amt} above ${h.x}`, (d, t) => !t.filter((b) => b.v <= 2).map((b) => b.d).includes(d), (d, t) => Math.min(...col(t, d)) > 2],
  [(h) => `SELECT A.${h.d} FROM ${h.T} A\nWHERE A.${h.v} > ${h.x}\nGROUP BY A.${h.d};`, (h) => `at least one ${one(h)} has a ${h.amt} above ${h.x}`, (d, t) => t.filter((b) => b.v > 2).some((b) => b.d === d), (d, t) => Math.max(...col(t, d)) > 2],
  [(h) => `SELECT A.${h.d} FROM ${h.T} A\nGROUP BY A.${h.d}\nHAVING AVG(A.${h.v}) > ${h.x};`, (h) => `the average ${h.amt} is above ${h.x}`, (d, t) => avg(t, d) > 2, (d, t) => sum(col(t, d)) > 2 * col(t, d).length],
  [(h) => `SELECT A.${h.d} FROM ${h.T} A\nGROUP BY A.${h.d}\nHAVING AVG(A.${h.v}) >= ALL (SELECT AVG(B.${h.v}) FROM ${h.T} B\n                          GROUP BY B.${h.d});`, (h) => `the average ${h.amt} is the highest among all ${h.gs} (with ties)`, (d, t) => all(uniq(t.map((b) => b.d)), (e) => avg(t, d) >= avg(t, e)), (d, t) => !t.some((b) => avg(t, b.d) > avg(t, d))],
  [(h) => `SELECT DISTINCT A.${h.d} FROM ${h.T} A\nWHERE A.${h.v} >= ALL (SELECT B.${h.v} FROM ${h.T} B);`, (h) => `some ${one(h)} has the highest ${h.amt} of the whole table`, (d, t) => t.some((a) => a.d === d && all(t, (b) => a.v >= b.v)), (d, t) => col(t, d).includes(Math.max(...t.map((b) => b.v)))],
  [(h) => `SELECT A.${h.d} FROM ${h.T} A\nGROUP BY A.${h.d}\nHAVING MIN(A.${h.v}) > ALL (SELECT B.${h.v} FROM ${h.T} B\n                         WHERE B.${h.d} <> A.${h.d});`, (h) => `every ${one(h)} has a higher ${h.amt} than all ${h.who} of the other ${h.gs}`, (d, t) => all(t.filter((b) => b.d !== d), (b) => Math.min(...col(t, d)) > b.v), (d, t) => col(t, d).every((v) => !t.some((b) => b.d !== d && b.v >= v))],
  [(h) => `SELECT A.${h.d} FROM ${h.T} A\nGROUP BY A.${h.d}\nHAVING COUNT(DISTINCT A.${h.v}) = 1;`, (h) => `all ${h.who} have the same ${h.amt}`, (d, t) => uniq(col(t, d)).length === 1, (d, t) => Math.max(...col(t, d)) === Math.min(...col(t, d))],
]
const rs = (f) => EMPS.map((t) => t.filter((a) => f(a, t)).map((a) => a.id).join('')).join('|')
const ds = (f) => EMPS.map((t) => ['X', 'Y', 'Z'].filter((d) => t.some((b) => b.d === d) && f(d, t)).join('')).join('|')
/** Outer join signs stay outside the formula. */
const oj = (e) => `$${e}$`.replace(/\\ ([⟕⟗])\\ /, '$ $1 $$')
const RSIG = ROWQ.map((q) => rs(q[2]))
const DSIG = DEPQ.map((q) => ds(q[2]))
F({
  id: 'db-sqlmean-all', s, tp: 'sql', m: 2, w: 1.3, tpl: 'db.sqlmean', tags: ['all-any', 'nested-query', 'group-by', 'sql'], basis: ['cse-2014-1-cs-54', 'cse-2015-1-cs-7', 'cse-2015-3-cs-3', 'cse-2014-2-cs-54'],
  gen(r) {
    const h = r.pick(TA)
    const dep = r.bool(0.45)
    const [L, S] = dep ? [DEPQ, DSIG] : [ROWQ, RSIG]
    const i = r.int(0, L.length - 1)
    const w = []
    for (const j of r.shuffle(range(0, L.length - 1))) if (w.length < 3 && S[j] !== S[i] && !w.some((x) => S[x] === S[j])) w.push(j)
    const Q = (j) => sq(dep ? L[j][0](h) : `SELECT A.${h.id} FROM ${h.T} A\nWHERE ${L[j][0](h)};`)
    const M = (j) => (dep ? `The ${h.gs} in which ${L[j][1](h)}` : `The ${h.who} that ${L[j][1](h)}`)
    const rev = r.bool(0.5)
    const pre = `Consider the table \`${h.T}(${h.id}, ${h.d}, ${h.v})\` with the primary key \`${h.id}\`. No value is NULL, and there is at least one row with ${h.d} = '${h.X}'.`
    const low = (x) => x[0].toLowerCase() + x.slice(1)
    const needs = (j) => `That needs the ${dep ? 'query' : 'condition'} ${k(L[j][0](h).replace(/\s+/g, ' ').replace(/;$/, ''))}.`
    return {
      t: rev ? `${pre} Which one of the following SQL queries returns exactly ${low(M(i))}?` : `${pre}\n\n${Q(i)}\n\nWhich one of the following does this query return?`,
      mcq: rev
        ? { c: [Q(i), `It returns ${low(M(i))}.`], w: w.map((j) => [Q(j), `It returns ${low(M(j))}.`]) }
        : { c: [M(i), 'This is the meaning of the condition.'], w: w.map((j) => [M(j), needs(j)]) },
      ap: '"> ALL" means larger than the maximum of the list, and "> ANY" means larger than the minimum. Then check whether the inner query depends on the outer row.',
      con: ['ALL and ANY', 'Nested query', 'GROUP BY and HAVING'],
      st: [['Read the inner query', dep ? `The result has one row for each ${h.g1}, so the condition must be read as a property of a whole ${h.g1}.` : `The outer query looks at one row A of \`${h.T}\` at a time. The inner query gives a list of ${h.v} values. ALL asks for the comparison with each value of the list; ANY asks for at least one.`],
        ['Say it in words', `${rev ? 'The right query is' : 'The query is'}\n\n${Q(i)}\n\nand it returns ${low(M(i))}.`],
        ['Rule out the others', w.map((j) => `- ${rev ? `One option returns ${low(M(j))}.` : `${M(j)}. ${needs(j)}`}`).join('\n')]],
      pit: ['"> ANY" does not mean "larger than all of them". One smaller value in the list is enough.'],
      chk: () => (dep ? ds : rs)(L[i][3]) === S[i] && w.every((j) => (dep ? ds : rs)(L[j][3]) === S[j]),
    }
  },
})

/* ── Relational algebra: expressions that can be written and evaluated ── */
const rel = (n) => ({ k: 'rel', n })
const sel = (c, f, a) => ({ k: 'sel', c, f, a })
const proj = (cs, a) => ({ k: 'proj', cs, a })
const bi = (k_) => (a, b) => ({ k: k_, a, b })
const join = bi('join'), cross = bi('cross'), minus = bi('minus'), union = bi('union'), inter = bi('inter'), div = bi('div')
/** ρ with new column names, given in order. */
const ren = (n, cs, a) => ({ k: 'ren', n, cs, a })
const SYM = { join: R`\bowtie`, cross: R`\times`, minus: '-', union: R`\cup`, inter: R`\cap`, div: R`\div` }
const cl = (c) => (c.length > 1 ? R`\text{${c}}` : c)
const tx = (n) => (n.k === 'rel' ? (n.n.length > 1 ? R`\text{${n.n}}` : n.n) : n.k === 'sel' ? R`\sigma_{${n.c}}(${tx(n.a)})` : n.k === 'proj' ? R`\pi_{${n.cs.map(cl).join(', ')}}(${tx(n.a)})` : n.k === 'ren' ? R`\rho_{${n.n}(${n.cs.map(cl).join(', ')})}(${tx(n.a)})` : [n.a, n.b].map((x) => (SYM[x.k] ? `(${tx(x)})` : tx(x))).join(` ${SYM[n.k]} `))
/** Rows are objects; the result is a set. */
function ev(n, db) {
  const set = (cols, rows) => { const m = new Map(rows.map((o) => [cols.map((c) => o[c]).join(), o])); return { cols, rows: [...m.values()], has: (o) => m.has(cols.map((c) => o[c]).join()) } }
  if (n.k === 'rel') return set(db[n.n].cols, db[n.n].rows.map((r) => Object.fromEntries(db[n.n].cols.map((c, i) => [c, r[i]]))))
  const a = ev(n.a, db)
  if (n.k === 'sel') return set(a.cols, a.rows.filter(n.f))
  if (n.k === 'proj') return set(n.cs, a.rows.map((o) => Object.fromEntries(n.cs.map((c) => [c, o[c]]))))
  if (n.k === 'ren') return set(n.cs, a.rows.map((o) => Object.fromEntries(n.cs.map((c, i) => [c, o[a.cols[i]]]))))
  const b = ev(n.b, db)
  if (n.k === 'union') return set(a.cols, [...a.rows, ...b.rows])
  if (n.k === 'minus') return set(a.cols, a.rows.filter((o) => !b.has(o)))
  if (n.k === 'inter') return set(a.cols, a.rows.filter((o) => b.has(o)))
  const com = a.cols.filter((c) => b.cols.includes(c))
  if (n.k === 'div') { const cs = a.cols.filter((c) => !b.cols.includes(c)); return set(cs, ev(proj(cs, n.a), db).rows.filter((o) => b.rows.every((p) => a.has({ ...o, ...p })))) }
  return set(uniq([...a.cols, ...b.cols]), a.rows.flatMap((o) => b.rows.filter((p) => com.every((c) => o[c] === p[c])).map((p) => ({ ...p, ...o }))))
}
const raSig = (e, W) => INST.map((w) => ev(e, { [W.S]: { cols: [W.sid, 'name'], rows: w.S.map((x) => [x, 'n']) }, [W.C]: { cols: [W.cid, W.d], rows: w.C.map((c) => [c[0], c[1] === 'D' ? W.v : 'zz']) }, [W.E]: { cols: [W.sid, W.cid], rows: w.E } }).rows.map((o) => Object.values(o)[0]).sort().join('')).join('|')
const RAGOAL = { ...GOAL,
  two: [(W) => `${W.verb} at least two different ${W.th}s`, (w, x) => mineOf(w, x).size >= 2],
  one: [(W) => `${W.verb} exactly one ${W.th}`, (w, x) => mineOf(w, x).size === 1],
  most: [(W) => `${W.verb} at most one ${W.th} (this includes those who ${W.verb} nothing)`, (w, x) => mineOf(w, x).size <= 1],
  mix: [(W) => `${W.verb} at least one ${W.kind} and at least one ${W.th} that is not a ${W.kind}`.replace('a Acme', 'an Acme').replace('a East', 'an East'), (w, x) => GOAL.some[1](w, x) && GOAL.other[1](w, x)],
}
const RSG = Object.fromEntries(Object.entries(RAGOAL).map(([g, x]) => [g, sigOf(x[1])]))
const RAQ = [
  ['all', (W, z) => div(rel(W.E), proj([W.cid], z.D)), 'Division keeps the ids that are paired with every value on the right side.'],
  ['all', (W, z) => minus(z.S, proj([W.sid], minus(cross(z.S, proj([W.cid], z.D)), rel(W.E)))), 'The inner difference gives the wanted pairs that are missing. Ids with a missing pair are removed, so the ids with no missing pair stay.'],
  ['some', (W, z) => proj([W.sid], join(rel(W.E), z.D)), 'The join keeps the pairs of the wanted kind. One such pair is enough.'],
  ['no', (W, z) => minus(z.S, proj([W.sid], join(rel(W.E), z.D))), 'The right side has the ids with at least one object of the kind. The difference removes them.'],
  ['only', (W, z) => minus(z.S, proj([W.sid], join(rel(W.E), z.O))), 'The right side has the ids with at least one object of another kind. The difference removes them, and ids without any pair stay.'],
  ['other', (W, z) => proj([W.sid], join(rel(W.E), z.O)), 'The join keeps the pairs of other kinds. One such pair is enough.'],
  ['notall', (W, z) => proj([W.sid], minus(cross(z.S, proj([W.cid], z.D)), rel(W.E))), 'The difference gives the wanted pairs that are missing. One missing pair is enough.'],
  ['every', (W, z) => div(rel(W.E), proj([W.cid], rel(W.C))), 'The right side has all objects, whatever their kind.'],
  ['two', (W, z) => proj([W.sid], z.TWO), 'The self-join finds two pairs with the same id and different objects.'],
  ['one', (W, z) => minus(proj([W.sid], rel(W.E)), proj([W.sid], z.TWO)), 'From the ids with at least one pair, the ids with two different objects are removed.'],
  ['most', (W, z) => minus(z.S, proj([W.sid], z.TWO)), 'From all ids, the ids with two different objects are removed. Ids without any pair stay.'],
  ['mix', (W, z) => inter(proj([W.sid], join(rel(W.E), z.D)), proj([W.sid], join(rel(W.E), z.O))), 'Each side needs one pair of its kind; the two pairs may be different ones.'],
]
const zOf = (W) => ({
  S: proj([W.sid], rel(W.S)),
  D: sel(R`\text{${W.d}} = \text{'${W.v}'}`, (o) => o[W.d] === W.v, rel(W.C)),
  O: sel(R`\text{${W.d}} \neq \text{'${W.v}'}`, (o) => o[W.d] !== W.v, rel(W.C)),
  // P(sid, cid2) joined with E(sid, cid): two different objects of one id
  TWO: sel(R`\text{${W.cid}} \neq \text{c2}`, (o) => o[W.cid] !== o.c2, join(rel(W.E), ren('P', [W.sid, 'c2'], rel(W.E)))),
})
F({
  id: 'db-ra-meaning', s, tp: 'ra', m: 2, w: 1.4, tpl: 'db.rameaning', tags: ['relational-algebra', 'division', 'set-difference', 'natural-join'], basis: ['cse-2014-3-cs-30', 'cse-2021-1-cs-27', 'cse-2018-cs-41', 'cse-2022-cs-15'],
  gen(r) {
    const W = r.pick(WORLDS)
    const z = zOf(W)
    const q = r.pick(RAQ)
    const e = q[1](W, z)
    const others = []
    for (const x of r.shuffle(RAQ)) if (others.length < 3 && x[0] !== q[0] && !others.some((y) => y[0] === x[0])) others.push(x)
    const rev = r.bool(0.45)
    const M = (g) => `The \`${W.sid}\` values of the ${W.who} who${sp(RAGOAL[g][0](W))}`
    const X = (x) => `$${tx(x[1](W, z))}$`
    return {
      t: rev ? `${introW(W)}\n\nWhich one of the following relational algebra expressions returns exactly the \`${W.sid}\` values of the ${W.who} who${sp(RAGOAL[q[0]][0](W))}?` : `${introW(W)}\n\nWhat does the following relational algebra expression return?\n\n$$${tx(e)}$$`,
      mcq: rev
        ? { c: [X(q), q[2]], w: others.map((x) => [X(x), `It returns the ${W.who} who${sp(RAGOAL[x[0]][0](W))}. ${x[2]}`]) }
        : { c: [M(q[0]), q[2]], w: others.map((x) => [M(x[0]), `That would be, for example, $${tx(x[1](W, z))}$.`]) },
      ap: 'Read the expression from the inside to the outside. Say for each part which ids or pairs it holds, and remember that a difference turns "at least one" into "no".',
      con: ['Relational algebra', 'Division', 'Set difference'],
      st: [['Read the parts', [`- $\\text{${W.E}}$ holds the pairs (${W.sid}, ${W.cid}) that exist.`, /neq \\text\{'/.test(tx(e)) ? `- $${tx(z.O)}$ holds the ${W.th}s that are not of the kind "${W.kind}".` : '', tx(e).includes(tx(z.D)) ? `- $${tx(z.D)}$ holds the ${W.kind}s.` : '', /rho/.test(tx(e)) ? `- $P$ is a copy of $\\text{${W.E}}$ in which ${W.cid} is called c2, so the join pairs up two tuples of the same ${W.sid}.` : ''].filter(Boolean).join('\n')],
        ['Put them together', `$$${tx(e)}$$\n\n${q[2]}`],
        ['Meaning', `The result is the set of ${W.sid} values of the ${W.who} who${sp(RAGOAL[q[0]][0](W))}.`]],
      pit: [`An id without any pair in ${W.E} still appears in $\\pi(\\text{${W.S}})$. Check this case: it separates many options.`],
      chk: () => [q, ...others].every((x) => raSig(x[1](W, z), W) === RSG[x[0]]),
    }
  },
})

/* ── Which identities hold: decided by evaluation on many small instances ── */
const RT = (() => {
  const r = rng(hash('db2-ra'))
  const two = (c1, c2, p) => ({ cols: [c1, c2], rows: range(1, 3).flatMap((a) => range(1, 3).filter(() => r.bool(p)).map((b) => [a, b])) })
  return range(1, 240).map(() => ({ R: two('A', 'B', r.pick([0.2, 0.4, 0.7])), T: two('A', 'B', r.pick([0.2, 0.4])), S: two('B', 'C', r.pick([0.1, 0.4, 0.7])), U: two('B', 'C', 0.3) }))
})()
const [rR, rT, rS, rU] = ['R', 'T', 'S', 'U'].map(rel)
const eqSet = (a, b) => a.rows.length === b.rows.length && a.rows.every((o) => b.has(o))
const holds = (l, m) => RT.every((d) => eqSet(ev(l, d), ev(m, d)))
const sA = (a) => sel('A = 2', (o) => o.A === 2, a)
const sB = (a) => sel('B = 2', (o) => o.B === 2, a)
const sNB = (a) => sel(R`B \neq 2`, (o) => o.B !== 2, a)
const sB3 = (a) => sel('B = 3', (o) => o.B === 3, a)
const pA = (a) => proj(['A'], a)
const pB = (a) => proj(['B'], a)
const ID = [
  [sA(join(rR, rS)), join(sA(rR), rS), true, 'The condition uses only $A$, which comes from $R$. So the selection can be done before the join.'],
  [sB(join(rR, rS)), join(sB(rR), rS), true, 'In the join the $B$ values of both tuples are equal, so testing one of them is enough.'],
  [pA(inter(rR, rT)), inter(pA(rR), pA(rT)), false, 'Take $R = \\{(1, 1)\\}$ and $T = \\{(1, 2)\\}$. The left side is empty and the right side is $\\{1\\}$.'],
  [pA(union(rR, rT)), union(pA(rR), pA(rT)), true, 'A value $a$ is in either side exactly when some tuple with $A = a$ is in $R$ or in $T$.'],
  [pA(minus(rR, rT)), minus(pA(rR), pA(rT)), false, 'Take $R = \\{(1, 1)\\}$ and $T = \\{(1, 2)\\}$. The left side is $\\{1\\}$ and the right side is empty.'],
  [sB(minus(rR, rT)), minus(sB(rR), rT), true, 'A tuple is in either side exactly when it is in $R$, satisfies the condition and is not in $T$.'],
  [sB(union(rR, rT)), union(sB(rR), rT), false, 'On the right side the tuples of $T$ are not tested, so tuples with $B \\neq 2$ can come in.'],
  [join(rR, union(rS, rU)), union(join(rR, rS), join(rR, rU)), true, 'A joined tuple uses one tuple from $S$ or one from $U$, so the join distributes over the union.'],
  [join(rR, minus(rS, rU)), minus(join(rR, rS), join(rR, rU)), true, 'The joined tuple contains the whole tuple $(b, c)$, so it is known whether that tuple is in $U$.'],
  [pB(join(rR, rS)), inter(pB(rR), pB(rS)), true, 'A value of $B$ is in the join exactly when it occurs in both relations.'],
  [proj(['A', 'B'], join(rR, rS)), rR, false, 'Tuples of $R$ whose $B$ value does not occur in $S$ are lost in the join.'],
  [pA(sNB(rR)), minus(pA(rR), pA(sB(rR))), false, 'Take $R = \\{(1, 2), (1, 3)\\}$. The left side is $\\{1\\}$ and the right side is empty.'],
  [inter(pA(sB(rR)), pA(sB3(rR))), pA(sel(R`B = 2 \wedge B = 3`, () => false, rR)), false, 'No single tuple has both values, so the right side is always empty. The left side uses two tuples.'],
  [sel(R`A = 2 \wedge B = 2`, (o) => o.A === 2 && o.B === 2, rR), inter(sA(rR), sB(rR)), true, 'A tuple of $R$ satisfies both conditions exactly when it is in both selections.'],
  [sel(R`A = 2 \vee B = 2`, (o) => o.A === 2 || o.B === 2, rR), union(sA(rR), sB(rR)), true, 'A tuple of $R$ satisfies one of the conditions exactly when it is in one of the selections.'],
  [minus(rR, minus(rR, rT)), inter(rR, rT), true, 'Removing from $R$ the tuples that are not in $T$ leaves the common tuples.'],
  [union(minus(rR, rT), rT), rR, false, 'The left side equals $R \\cup T$, which is larger than $R$ when $T$ has a tuple outside $R$.'],
  [join(rR, rT), inter(rR, rT), true, 'Both attributes are common, so only equal tuples join.'],
  [join(pA(rR), pB(rR)), rR, false, 'The two projections have no common attribute, so the join is a Cartesian product and can add tuples.'],
  [div(cross(pA(rR), pB(rS)), pB(rS)), pA(rR), false, 'If $S$ is empty, the product is empty and so is the left side, while the right side need not be empty.'],
  [pA(join(rR, rS)), pA(join(rR, pB(rS))), true, 'Only the $B$ values of $S$ decide which tuples of $R$ find a partner.'],
  [pA(sA(rR)), sA(pA(rR)), true, 'The condition uses only $A$, which is kept by the projection.'],
  [cross(div(rR, pB(rS)), pB(rS)), rR, false, 'The left side holds only the tuples of $R$ whose $A$ value is paired with every $B$ value of $S$, and only those $B$ values.'],
].map(([l, m, t, why]) => {
  if (holds(l, m) !== t) throw new Error(`identity ${tx(l)} = ${tx(m)}`)
  return [`$${tx(l)} = ${tx(m)}$`, t, why]
})
pool({
  id: 'db-ra-equiv', s, tp: 'ra', m: 2, w: 1.1, tpl: 'db.rameaning', tags: ['relational-algebra', 'query-optimization', 'selection-pushdown', 'natural-join'], basis: ['cse-2024-2-cs-35', 'cse-2014-3-cs-21', 'cse-2018-cs-41', 'cse-2022-cs-15'],
  stem: 'Let $R(A, B)$ and $T(A, B)$ be relations with the same schema, and let $S(B, C)$ and $U(B, C)$ be relations with the same schema. All attributes are integers, relations are sets of tuples, and no key or foreign key is declared. Relational algebra uses set semantics. Which of the following equalities hold(s) for all instances?',
  idea: 'Take one tuple and ask when it is in the left side and when it is in the right side. If a doubt stays, try relations with one or two tuples, or an empty relation.',
  items: ID,
})

/* ── Join sizes ── */
const JS_ = [
  { t: (m, n) => [`the common attribute $B$ is the primary key of $S$. It is neither a key nor a foreign key in $R$, and it is never NULL`, R`R \bowtie S`], hi: (m) => m, lo: () => 0, kR: 0, kS: 1, w: 'Each tuple of $R$ meets at most one tuple of $S$, because $B$ is a key of $S$. It may also meet none.' },
  { t: () => ['the common attribute $B$ is the primary key of $S$ and a foreign key in $R$ that refers to $S$. It is never NULL', R`R \bowtie S`], hi: (m) => m, lo: (m) => m, kR: 0, kS: 1, fk: 1, w: 'The foreign key makes sure that each tuple of $R$ meets a tuple of $S$, and the key makes sure that it meets only one.' },
  { t: () => ['the common attribute $B$ is not a key in either relation and is never NULL', R`R \bowtie S`], hi: (m, n) => m * n, lo: () => 0, kR: 0, kS: 0, w: 'If all tuples have the same $B$ value, every pair joins. If the $B$ values are different in the two relations, no pair joins.' },
  { t: () => ['the common attribute $B$ is the primary key of both relations', R`R \bowtie S`], hi: (m, n) => Math.min(m, n), lo: () => 0, kR: 1, kS: 1, w: 'Each tuple meets at most one tuple of the other relation, so the smaller relation limits the size.' },
  { t: () => ['the common attribute $B$ is the primary key of both relations', R`R\ ⟕\ S`], o: 'left', hi: (m) => m, lo: (m) => m, kR: 1, kS: 1, w: 'Each tuple of $R$ appears exactly once: with its one partner, or with NULL values if there is none.' },
  { t: () => ['the common attribute $B$ is not a key in either relation and is never NULL', R`R\ ⟕\ S`], o: 'left', hi: (m, n) => m * n, lo: (m) => m, kR: 0, kS: 0, w: 'If all $B$ values are equal, every pair joins. A tuple of $R$ always gives at least one row, so the size cannot fall below the size of $R$.' },
  { t: () => ['the common attribute $B$ is the primary key of both relations', R`R\ ⟗\ S`], o: 'full', hi: (m, n) => m + n, lo: (m, n) => Math.max(m, n), kR: 1, kS: 1, w: 'With no common value, every tuple stands alone. With as many matches as possible, each tuple of the smaller relation shares a row with one of the larger relation.' },
  { t: () => ['the common attribute $B$ is the primary key of $S$. It is neither a key nor a foreign key in $R$, and it is never NULL', R`R\ ⟗\ S`], o: 'full', hi: (m, n) => m + n, lo: (m, n) => Math.max(m, n), kR: 0, kS: 1, w: 'Each tuple of $R$ gives exactly one row, and each tuple of $S$ without a partner gives one more. All $n$ tuples of $S$ can be without a partner; at most $\\min(m, n)$ of them can have one.' },
]
/** All multisets of B values for tiny sizes. */
function brute(q, m, n) {
  const V = range(1, m + n)
  const lists = (len, key, from) => (len === 0 ? [[]] : V.filter((v) => v >= from).flatMap((v) => lists(len - 1, key, key ? v + 1 : v).map((x) => [v, ...x])))
  let lo = Infinity
  let hi = -1
  for (const a of lists(m, q.kR, 1)) for (const b of lists(n, q.kS, 1)) {
    if (q.fk && !a.every((x) => b.includes(x))) continue
    let c = sum(a.map((x) => b.filter((y) => y === x).length))
    if (q.o) c += a.filter((x) => !b.includes(x)).length
    if (q.o === 'full') c += b.filter((x) => !a.includes(x)).length
    lo = Math.min(lo, c)
    hi = Math.max(hi, c)
  }
  return [lo, hi]
}
F({
  id: 'db-ra-joinsize', s, tp: 'ra', m: 1, w: 1, tpl: 'db.raeval', tags: ['join', 'cardinality', 'foreign-key', 'relational-algebra'], basis: ['cse-2010-cs-43', 'cse-2015-2-cs-32', 'cse-2012-cs-50', 'cse-2021-1-cs-23'],
  gen(r) {
    const q = r.pick(JS_)
    const m = r.int(3, 30) * 10
    let n = r.int(3, 30) * 10
    if (n === m) n += 20
    const [cond, ex] = q.t(m, n)
    const [lo, hi] = [q.lo(m, n), q.hi(m, n)]
    const ask = lo === hi ? r.pick([0, 1]) : r.pick([1, 1, 2, ...(lo ? [0, 0] : [])])
    const v = [lo, hi, hi - lo][ask]
    return {
      t: `Relation $R(A, B)$ has ${m} tuples and relation $S(B, C)$ has ${n} tuples. Here ${cond}. ${q.o ? `The expression ${oj(ex)} is the natural ${q.o === 'left' ? 'left outer' : 'full outer'} join of $R$ and $S$. ` : ''}${['The smallest possible number of tuples in', 'The largest possible number of tuples in', 'Let $x$ be the largest and $y$ the smallest possible number of tuples in'][ask]} ${oj(ex)} ${ask === 2 ? '. The value of $x - y$ is' : 'is'} ______.`.replace('$ .', '$.'),
      nat: v,
      ap: 'Ask how many partners one tuple can have. A key on the other side means at most one; a foreign key that is not NULL means at least one; an outer join keeps tuples without a partner.',
      con: ['Size of a join', 'Primary key and foreign key', ...(q.o ? ['Outer join'] : [])],
      st: [['Partners of one tuple', q.w], ['Largest size', `With $m = ${m}$ and $n = ${n}$ the largest size is $${hi}$.`], ['Smallest size', `The smallest size is $${lo}$.${ask === 2 ? ` The difference is $${hi} - ${lo} = ${v}$.` : ''}`]],
      pit: ['The largest size is $m \\times n$ only when the common attribute is not a key on either side.'],
      chk: () => { for (const a of [1, 2, 3]) for (const b of [1, 2, 3]) { const x = brute(q, a, b); if (x[0] !== q.lo(a, b) || x[1] !== q.hi(a, b)) return -1 } return v },
    }
  },
})
F({
  id: 'db-ra-rows', s, tp: 'ra', m: 1, w: 1.1, tpl: 'db.raeval', tags: ['relational-algebra', 'outer-join', 'natural-join', 'division'], basis: ['cse-2017-1-cs-46', 'cse-2019-cs-55', 'cse-2021-1-cs-23', 'cse-2024-1-cs-25'],
  gen(r) {
    for (;;) {
      const pairs = (n, a, b) => r.sample(range(1, a).flatMap((x) => range(1, b).map((y) => [x, y])), n)
      const A = pairs(r.int(5, 7), 4, 4).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const B = pairs(r.int(3, 5), 5, 3).map(([x, y]) => [x, y + 5]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
      const D = r.sample(range(1, 4), 2).sort().map((x) => [x])
      const db = { R: { cols: ['A', 'B'], rows: A }, S: { cols: ['B', 'C'], rows: B }, D: { cols: ['B'], rows: D } }
      const hit = (x) => B.filter((y) => y[0] === x[1])
      const nj = sum(A.map((x) => hit(x).length))
      const la = A.filter((x) => !hit(x).length)
      const lb = B.filter((y) => !A.some((x) => x[1] === y[0]))
      const per = `For each tuple of $R$, count the tuples of $S$ with the same $B$ value: ${A.map((x) => `(${x}) has ${hit(x).length}`).join(', ')}. The natural join has ${nj} tuples.`
      const list = (xs) => (xs.length ? xs.map((x) => `(${x})`).join(', ') : 'none')
      const byA = uniq(A.map((x) => x[0])).map((a) => [a, A.filter((x) => x[0] === a).map((x) => x[1])])
      const th = A.map((x) => B.filter((y) => x[0] < y[0]).length)
      const V = r.pick([
        { e: R`R \bowtie S`, n: nj, s: [per], q: 'SELECT COUNT(*) FROM R JOIN S ON R.B = S.B' },
        { e: R`R\ ⟕\ S`, d: 'natural left outer join', n: nj + la.length, s: [per, `Tuples of $R$ without a partner: ${list(la)}. Each gives one row with NULL.`], q: 'SELECT COUNT(*) FROM R LEFT JOIN S ON R.B = S.B' },
        { e: R`R\ ⟗\ S`, d: 'natural full outer join', n: nj + la.length + lb.length, s: [per, `Tuples of $R$ without a partner: ${list(la)}. Tuples of $S$ without a partner: ${list(lb)}. Each gives one row with NULL.`], q: 'SELECT COUNT(*) FROM R FULL JOIN S ON R.B = S.B' },
        { e: R`\pi_{A, C}(R \bowtie S)`, n: uniq(A.flatMap((x) => hit(x).map((y) => `${x[0]},${y[1]}`))).length, s: [per, `The $(A, C)$ pairs of the join are ${A.flatMap((x) => hit(x).map((y) => `(${x[0]},${y[1]})`)).join(', ')}. Equal pairs are kept only once.`], q: 'SELECT COUNT(*) FROM (SELECT DISTINCT A, C FROM R JOIN S ON R.B = S.B)' },
        { e: R`\pi_A(R) - \pi_A(R \bowtie S)`, n: byA.filter(([, bs]) => !bs.some((b) => B.some((y) => y[0] === b))).length, s: [per, `The $A$ values of $R$ are ${byA.map((x) => x[0]).join(', ')}. Those that appear in the join are ${uniq(A.filter((x) => hit(x).length).map((x) => x[0])).join(', ') || 'none'}.`], q: 'SELECT COUNT(*) FROM (SELECT A FROM R EXCEPT SELECT A FROM R JOIN S ON R.B = S.B)' },
        { e: R`R \div D`, n: byA.filter(([, bs]) => D.every((d) => bs.includes(d[0]))).length, s: [`An $A$ value is in $R \\div D$ if it is paired in $R$ with both $B$ values of $D$: ${D.flat().join(' and ')}.`, byA.map(([a, bs]) => `- $A = ${a}$ has $B$ values ${bs.join(', ')}: ${D.every((d) => bs.includes(d[0])) ? 'yes' : 'no'}`).join('\n')], q: 'SELECT COUNT(*) FROM (SELECT DISTINCT A FROM R X WHERE NOT EXISTS (SELECT B FROM D EXCEPT SELECT B FROM R WHERE R.A = X.A))' },
        { e: R`R \bowtie_{R.A < S.B} S`, n: sum(th), s: [`This is a theta join: a pair of tuples is kept if $A$ of the first is smaller than $B$ of the second. The two $B$ columns need not be equal.`, `Partners per tuple of $R$: ${A.map((x, i) => `(${x}) has ${th[i]}`).join(', ')}.`], q: 'SELECT COUNT(*) FROM R, S WHERE R.A < S.B' },
      ])
      if (V.n < 1 || !la.length || !lb.length || nj < 2) continue
      const use = { R: db.R, ...(V.e.includes('D') ? { D: db.D } : { S: db.S }) }
      return {
        t: `Consider the following relations.\n\n${shows(use)}\n\nThe number of tuples in ${V.d ? `the ${V.d} ` : ''}${oj(V.e)} is ______.`,
        nat: V.n,
        ap: 'Go through the tuples of $R$ one by one and count the partners. Then add the tuples without a partner (outer join) or remove equal tuples (projection).',
        con: ['Relational algebra', V.d ? 'Outer join' : V.e.includes('div') ? 'Division' : 'Join', 'Set semantics'],
        st: [['Go through the tuples', V.s[0]], ['Finish the count', V.s[1] ?? 'No tuple is added or removed after the join.'], ['Result', `The result has **${V.n}** ${V.n === 1 ? 'tuple' : 'tuples'}.`]],
        pit: ['A projection in relational algebra removes duplicates, unlike a plain SELECT in SQL.'],
        chk: () => sqlRun(use, V.q)?.[0][0] ?? V.n,
      }
    }
  },
})

/* ── Tuple relational calculus ── */
const im = (a, b) => !a || b
/* On an instance: E(x, c) is enrolment. [meaning, body, test, reason] */
const has = (w, x, c) => w.E.some((e) => e[0] === x && e[1] === c)
const tq = (W) => ({ D: R`c.\text{${W.d}} = \text{'${W.v}'}`, ND: R`c.\text{${W.d}} \neq \text{'${W.v}'}`, C: R`c \in \text{${W.C}}`, E: R`e \in \text{${W.E}}`, L: R`e.\text{${W.sid}} = s.\text{${W.sid}} \wedge e.\text{${W.cid}} = c.\text{${W.cid}}` })
const TRC = [
  ['all', (W, q) => R`\forall ${q.C}\ (${q.D} \Rightarrow \exists ${q.E}\ (${q.L}))`, (w, x) => w.C.every((c) => im(c[1] === 'D', has(w, x, c[0]))), 'For each object of the kind there must be a pair with $s$.'],
  ['all', (W, q) => R`\neg \exists ${q.C}\ (${q.D} \wedge \neg \exists ${q.E}\ (${q.L}))`, (w, x) => !w.C.some((c) => c[1] === 'D' && !has(w, x, c[0])), 'There is no object of the kind without a pair with $s$.'],
  ['some', (W, q) => R`\exists ${q.C}\ (${q.D} \wedge \exists ${q.E}\ (${q.L}))`, (w, x) => w.C.some((c) => c[1] === 'D' && has(w, x, c[0])), 'One object of the kind with a pair is enough.'],
  ['no', (W, q) => R`\forall ${q.C}\ (${q.D} \Rightarrow \neg \exists ${q.E}\ (${q.L}))`, (w, x) => w.C.every((c) => im(c[1] === 'D', !has(w, x, c[0]))), 'For each object of the kind there must be no pair with $s$.'],
  ['only', (W, q) => R`\forall ${q.C}\ (\exists ${q.E}\ (${q.L}) \Rightarrow ${q.D})`, (w, x) => w.C.every((c) => im(has(w, x, c[0]), c[1] === 'D')), 'Each object paired with $s$ must be of the kind. If $s$ has no pair, this is true.'],
  ['only', (W, q) => R`\neg \exists ${q.C}\ (${q.ND} \wedge \exists ${q.E}\ (${q.L}))`, (w, x) => !w.C.some((c) => c[1] !== 'D' && has(w, x, c[0])), 'There is no object of another kind that is paired with $s$.'],
  ['notall', (W, q) => R`\exists ${q.C}\ (${q.D} \wedge \neg \exists ${q.E}\ (${q.L}))`, (w, x) => w.C.some((c) => c[1] === 'D' && !has(w, x, c[0])), 'One object of the kind without a pair with $s$ is enough.'],
  ['every', (W, q) => R`\forall ${q.C}\ \exists ${q.E}\ (${q.L})`, (w, x) => w.C.every((c) => has(w, x, c[0])), 'There is no condition on the kind, so every object must be paired with $s$.'],
  ['other', (W, q) => R`\exists ${q.C}\ (${q.ND} \wedge \exists ${q.E}\ (${q.L}))`, (w, x) => w.C.some((c) => c[1] !== 'D' && has(w, x, c[0])), 'One object of another kind with a pair is enough.'],
]
const TROW = [
  [4, (h) => R`\forall b \in \text{${h.T}}\ (b.\text{${h.d}} = a.\text{${h.d}} \Rightarrow b.\text{${h.v}} \leq a.\text{${h.v}})`, (a, t) => t.every((b) => im(b.d === a.d, b.v <= a.v))],
  [4, (h) => R`\neg \exists b \in \text{${h.T}}\ (b.\text{${h.d}} = a.\text{${h.d}} \wedge b.\text{${h.v}} > a.\text{${h.v}})`, (a, t) => !t.some((b) => b.d === a.d && b.v > a.v)],
  [5, (h) => R`\exists b \in \text{${h.T}}\ (b.\text{${h.d}} = a.\text{${h.d}} \wedge b.\text{${h.v}} < a.\text{${h.v}})`, (a, t) => t.some((b) => b.d === a.d && b.v < a.v)],
  [7, (h) => R`\forall b \in \text{${h.T}}\ (b.\text{${h.d}} \neq a.\text{${h.d}} \Rightarrow b.\text{${h.v}} < a.\text{${h.v}})`, (a, t) => t.every((b) => im(b.d !== a.d, b.v < a.v))],
  [0, (h) => R`\forall b \in \text{${h.T}}\ (b.\text{${h.d}} = \text{'${h.X}'} \Rightarrow b.\text{${h.v}} < a.\text{${h.v}})`, (a, t) => t.every((b) => im(b.d === 'X', b.v < a.v))],
  [1, (h) => R`\exists b \in \text{${h.T}}\ (b.\text{${h.d}} = \text{'${h.X}'} \wedge b.\text{${h.v}} < a.\text{${h.v}})`, (a, t) => t.some((b) => b.d === 'X' && b.v < a.v)],
  [9, (h) => R`\neg \exists b \in \text{${h.T}}\ (b.\text{${h.v}} > a.\text{${h.v}})`, (a, t) => !t.some((b) => b.v > a.v)],
  [6, (h) => R`\neg \forall b \in \text{${h.T}}\ (b.\text{${h.d}} = a.\text{${h.d}} \Rightarrow b.\text{${h.v}} \leq a.\text{${h.v}})`, (a, t) => !t.every((b) => im(b.d === a.d, b.v <= a.v))],
]
F({
  id: 'db-trc', s, tp: 'ra', m: 2, w: 2, tpl: 'db.trc', tags: ['tuple-relational-calculus', 'quantifiers', 'relational-algebra', 'sql'], basis: ['cse-2025-1-cs-29', 'cse-2017-1-cs-41', 'cse-2026-1-cs-33', 'cse-2013-cs-35'],
  gen(r) {
    const con = ['Tuple relational calculus', 'Quantifiers', 'Implication inside a universal quantifier']
    const pit = ['$\\forall$ goes with $\\Rightarrow$, and $\\exists$ goes with $\\wedge$. An implication is true when its left side is false, so tuples that fail the condition do no harm.']
    if (r.bool(0.35)) {
      const h = r.pick(TA)
      const q = r.pick(TROW)
      const M = (j) => `The ${h.who} that ${ROWQ[j][1](h)}`
      const w = r.sample(range(0, ROWQ.length - 1).filter((j) => j !== q[0] && RSIG[j] !== RSIG[q[0]]), 3)
      const F_ = R`\{a \mid a \in \text{${h.T}} \wedge ${q[1](h)}\}`
      return {
        t: `Consider the relation \`${h.T}(${h.id}, ${h.d}, ${h.v})\` with the primary key \`${h.id}\`. No value is NULL, and there is at least one tuple with ${h.d} = '${h.X}'. Which one of the following does this tuple relational calculus query return?\n\n$$${F_}$$`,
        mcq: { c: [M(q[0]), 'This is what the formula says about the tuple $a$.'], w: w.map((j) => [M(j), 'The formula says something else: there is a small relation on which the two results differ.']) },
        ap: 'The free variable is the tuple that is returned. Read the quantified part as a condition on this tuple: "for all b" is a test against each tuple, "there is a b" needs one witness.',
        con, pit,
        st: [['Free and bound variables', `$a$ is free: the query returns tuples of \`${h.T}\`. $b$ is bound and runs over the same relation, so $a$ itself is also one of its values.`], ['Read the condition', `The part after $\\wedge$ is\n\n$$${q[1](h)}$$\n\n${/neg/.test(q[1](h)) ? 'Move the negation inside if this helps: $\\neg \\exists b\\,(P \\wedge Q)$ is the same as $\\forall b\\,(P \\Rightarrow \\neg Q)$.' : 'It compares $a$ with the tuples $b$ that satisfy the first part.'}`], ['Meaning', `${M(q[0])}.`]],
        chk: () => rs(q[2]) === RSIG[q[0]],
      }
    }
    const W = r.pick(WORLDS)
    const z = zOf(W)
    const Q = tq(W)
    const q = r.pick(TRC)
    const mode = r.pick(['words', 'words', 'ra', 'sql'])
    const F_ = R`\{t \mid \exists s \in \text{${W.S}}\ (t.\text{${W.sid}} = s.\text{${W.sid}} \wedge ${q[1](W, Q)})\}`
    const gs = r.sample(Object.keys(GOAL).filter((g) => g !== q[0]), 3)
    const opt = (g) => (mode === 'words' ? `The \`${W.sid}\` values of the ${W.who} who${sp(GOAL[g][0](W))}` : mode === 'ra' ? `$${tx(r.pick(RAQ.filter((x) => x[0] === g))[1](W, z))}$` : sq(`SELECT S.${W.sid} FROM ${W.S} S\nWHERE ${r.pick(DIVQ.filter((x) => x[0] === g))[1](W)};`))
    const ret = (g) => `It returns the ${W.who} who${sp(GOAL[g][0](W))}.`
    return {
      t: `${introW(W)}\n\nConsider this query in tuple relational calculus.\n\n$$${F_}$$\n\n${{ words: 'Which one of the following does it return?', ra: 'Which one of the following relational algebra expressions is equivalent to it?', sql: 'Which one of the following SQL queries is equivalent to it?' }[mode]}`,
      mcq: { c: [opt(q[0]), mode === 'words' ? q[3] : ret(q[0])], w: gs.map((g) => [opt(g), mode === 'words' ? `That needs the condition $${TRC.find((x) => x[0] === g)[1](W, Q)}$ instead.` : ret(g)]) },
      ap: 'Fix one tuple $s$ and read the quantifiers from the left to the right. Turn the formula into one sentence about $s$, and only then look at the options.',
      con, pit,
      st: [['The free variable', `The result tuples $t$ have one attribute, \`${W.sid}\`, taken from a tuple $s$ of \`${W.S}\`. So the query returns the ${W.who} that satisfy the rest of the formula.`],
        ['Read the condition on s', `$$${q[1](W, Q)}$$\n\n${q[3]}`],
        ['Meaning', `The query returns the ${W.who} who${sp(GOAL[q[0]][0](W))}.${mode === 'words' ? '' : ' The option with the same meaning is the answer.'}`]],
      chk: () => sigOf(q[2]) === GSIG[q[0]],
    }
  },
})

/* ── Transactions: ACID, recoverability, protocols, log ── */
const ACID = {
  Atomicity: ['A transfer of money crashes after the debit and before the credit. After the restart the debit is still in the database.', 'A transaction that inserts an order and its three items fails after two items, and the order with two items stays in the database.', 'A transaction is aborted by its user, but one of its three updates is not undone.', 'A salary raise for all employees stops halfway because of a power failure, and after recovery only half of the employees have the raise.'],
  Consistency: ['A transfer program debits 500 from one account and credits 400 to another. It runs alone and commits, and the rule "the total stays the same" is broken.', 'A transaction runs alone without any failure and commits with two employees having the same employee number, although employee numbers must be unique.', 'A booking program that runs alone commits a booking for seat 90 in a hall that must not have more than 80 seats.', 'A program that runs alone deletes a department and commits, while employees still refer to this department against the foreign key rule.'],
  Isolation: ['Two transactions read the same balance at the same time. Both add their amount and write, and one of the two updates is lost.', 'While T1 is still running, T2 reads a value written by T1. T1 is then rolled back, but T2 has already used the value.', 'A report adds up all accounts while a transfer between two of them is running, and it counts the moved amount twice.', 'Two transactions book the last free seat at the same time, because each of them sees the state before the other one writes.'],
  Durability: ['A user gets the message that the transaction has committed. One minute later the server loses power, and after the restart the update is missing.', 'The log records of a committed transaction were only in main memory. They are lost in a crash, and so is the transaction.', 'After a crash the recovery manager does not redo a committed transaction whose changed pages were not yet on disk.', 'A committed booking disappears from the database when the system restarts after a failure.'],
}
const AW = { Atomicity: 'All operations of a transaction must take effect, or none. Here a part of an unfinished transaction stays.', Consistency: 'A transaction that runs alone and completely must keep the database correct. Here the program itself breaks a rule.', Isolation: 'Transactions that run at the same time must not disturb each other. Here one sees or overwrites the unfinished work of another.', Durability: 'The effect of a committed transaction must survive a failure. Here it is lost after the commit.' }
F({
  id: 'db-acid', s, tp: 'transactions', m: 1, w: 1.9, tpl: 'db.acid', tags: ['acid', 'transactions', 'durability'], basis: ['cse-2015-2-cs-1', 'cse-2016-1-cs-22', 'cse-2024-2-cs-9', 'cse-2025-2-cs-17'],
  gen(r) {
    const P = Object.keys(ACID)
    const base = { ap: 'Ask three questions. Did a part of an unfinished transaction stay? Did two running transactions disturb each other? Was something lost after the commit? If none of these fits, the program itself broke a rule.', con: ['ACID properties', 'Transactions'], pit: ['Atomicity is about unfinished transactions, and durability is about committed ones. Both can show up after a crash.'] }
    if (r.bool(0.5)) {
      const o = r.shuffle(P)
      const sc = o.map((p) => r.pick(ACID[p]))
      const props = [...P]
      const key = (perm) => perm.map((p, i) => `${'PQRS'[i]}-${props.indexOf(p) + 1}`).join(', ')
      const w = []
      let guard = 0
      while (w.length < 3 && guard++ < 200) { const q = [...o]; const [i, j] = r.sample([0, 1, 2, 3], 2); [q[i], q[j]] = [q[j], q[i]]; if (r.bool(0.4)) { const z = r.sample([0, 1, 2, 3], 2); [q[z[0]], q[z[1]]] = [q[z[1]], q[z[0]]] } if (key(q) !== key(o) && !w.some((x) => x[0] === key(q))) { const d = q.findIndex((p, x) => p !== o[x]); w.push([key(q), `${'PQRS'[d]} is a case of ${o[d].toLowerCase()}, not of ${q[d].toLowerCase()}.`]) } }
      return { ...base,
        t: `Each situation P, Q, R, S violates one ACID property most directly. Match the situations with the properties.\n\n${sc.map((x, i) => `**${'PQRS'[i]}.** ${x}`).join('\n\n')}\n\n${props.map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
        mcq: { c: [key(o), 'Each situation is matched with the property that it breaks.'], w },
        st: [['Recall the properties', 'Atomicity: all or nothing. Consistency: a correct program keeps the rules of the database. Isolation: running transactions do not disturb each other. Durability: committed results survive failures.'], ['Match', o.map((p, i) => `- ${'PQRS'[i]}: ${AW[p]} So it is **${p.toLowerCase()}**.`).join('\n')]] }
    }
    const p = r.pick(P)
    const [x, y] = r.sample(ACID[p], 2)
    const two = r.bool(0.5)
    return { ...base,
      t: two ? `Consider these two situations in a database system.\n\n(i) ${x}\n\n(ii) ${y}\n\nBoth situations violate the same ACID property. Which one is it?` : `Consider this situation in a database system.\n\n${x}\n\nWhich one of the ACID properties is violated most directly?`,
      mcq: { c: [p, AW[p]], w: P.filter((q) => q !== p).map((q) => [q, { Atomicity: 'No part of an unfinished transaction is left behind here.', Consistency: 'The program itself is not said to break a rule when it runs alone without failure.', Isolation: 'The problem does not come from two transactions that run at the same time.', Durability: 'No result of a committed transaction is lost in a failure here.' }[q]]) },
      st: [['Find the moment of the problem', AW[p]], ['Name the property', `This property is **${p.toLowerCase()}**.`]] }
  },
})
const op = (o) => (o.a === 'C' ? R`C_{${o.t}}` : R`${o.a}_{${o.t}}(${o.x})`)
const LV = ['not recoverable', 'recoverable but not cascadeless', 'cascadeless but not strict', 'strict']
/** Class of a schedule without aborts, with every transaction committed. */
function klass(S) {
  const done = new Set()
  const last = {}
  const from = {}
  const note = []
  let lv = 3
  for (const o of S) {
    if (o.a === 'C') {
      for (const [f, x] of from[o.t] ?? []) if (!done.has(f)) { lv = 0; note.push(`$T_${o.t}$ has read $${x}$ from $T_${f}$ but commits before $T_${f}$.`) }
      done.add(o.t)
      continue
    }
    const w = last[o.x]
    if (w && w !== o.t && !done.has(w)) {
      if (o.a === 'R') { lv = Math.min(lv, 1); note.push(`$${op(o)}$ reads the value written by $T_${w}$, which has not committed yet.`) } else { lv = Math.min(lv, 2); note.push(`$${op(o)}$ overwrites the value written by $T_${w}$, which has not committed yet.`) }
    }
    if (o.a === 'R' && w && w !== o.t) (from[o.t] ??= []).push([w, o.x])
    if (o.a === 'W') last[o.x] = o.t
  }
  return { lv, note, from }
}
F({
  id: 'db-recov', s, tp: 'transactions', m: 2, w: 2, tpl: 'db.recov', tags: ['recoverability', 'cascading-abort', 'strict', 'schedules'], basis: ['cse-2014-2-cs-29', 'cse-2015-3-cs-29', 'cse-2016-2-cs-51', 'cse-2025-1-cs-5'],
  gen(r) {
    const want = r.int(0, 3)
    const n = r.pick([2, 3, 3])
    const mk = () => {
      const L = range(1, n).map((t) => {
        const p = []
        let g = 0
        const len = r.int(2, 3)
        while (p.length < len && g++ < 40) { const o = { t, a: r.bool(0.5) ? 'W' : 'R', x: r.pick(n === 2 ? ['X', 'Y'] : ['X', 'Y', 'Z']) }; if (!p.some((q) => q.x === o.x && (q.a === o.a || q.a === 'W'))) p.push(o) }
        return [...p, { t, a: 'C' }]
      })
      const S = []
      while (L.some((p) => p.length)) S.push(r.pick(L.filter((p) => p.length)).shift())
      return S
    }
    for (let i = 0; i < 6000; i++) {
      const S = mk()
      const c = klass(S)
      const nf = sum(Object.values(c.from).map((x) => x.length))
      // Every class needs a value that passes between transactions, or an overwrite, so that the test is real.
      if (c.lv !== want || nf < 1) continue
      const ser = S.every((o, j) => j === 0 || S[j - 1].t === o.t || S[j - 1].a === 'C')
      if (ser) continue
      const lv = c.lv
      const rf = Object.entries(c.from).flatMap(([t, xs]) => xs.map(([f, x]) => `$T_${t}$ reads $${x}$ from $T_${f}$`))
      const msq = r.bool(0.4)
      const why = ['Each transaction must commit after all transactions from which it has read.', 'No transaction may read a value written by a transaction that has not committed.', 'No transaction may read or overwrite a value written by a transaction that has not committed.']
      const yes = [lv >= 1, lv >= 2, lv >= 3]
      const nm = ['recoverable', 'cascadeless (it avoids cascading rollbacks)', 'strict']
      const readers = [1, 2, 3].slice(0, n).filter((t) => (c.from[t] ?? []).length)
      const stm = [...nm.map((x, j) => [`$S$ is ${x}.`, yes[j], `${why[j]} ${yes[j] ? 'This holds here.' : 'This is broken here.'}`]), r.bool() ? [`Some transaction in $S$ reads a value written by another transaction.`, true, `${rf.join('; ')}.`] : ['Every transaction in $S$ reads only values that were in the database before $S$ started, or its own values.', false, `${rf.join('; ')}.`]]
      if (msq && !stm.some((x) => x[1])) continue
      return {
        t: `Consider the following schedule $S$ of ${n === 2 ? 'two' : 'three'} transactions. $R_i(X)$ and $W_i(X)$ are a read and a write of item $X$ by transaction $T_i$, and $C_i$ is the commit of $T_i$.\n\n$S$: ${S.map((o) => `$${op(o)}$`).join('; ')}\n\n${msq ? 'Which of the following statements is/are TRUE?' : 'Which one of the following describes $S$?'}`,
        ...(msq ? { msq: stm } : { mcq: { c: [`$S$ is ${LV[lv]}`, lv === 0 ? 'A reader commits before the transaction from which it has read.' : lv === 3 ? 'No item is read or overwritten while its last writer is uncommitted.' : 'The first condition holds and the next stronger one is broken.'], w: LV.map((x, j) => [`$S$ is ${x}`, j]).filter((x) => x[1] !== lv).map(([x, j]) => [x, j > lv ? `The condition for this is broken: ${(lv === 0 && c.note.find((y) => /commits before/.test(y))) || c.note[0]}` : ['Every reader commits after the writer from which it has read.', 'No uncommitted value is read.', 'No uncommitted value is overwritten either.'][j]]) } }),
        ap: 'Find who reads from whom. Then compare the read, the commit of the writer and the commit of the reader. For strictness check the overwrites as well.',
        con: ['Recoverable schedule', 'Cascadeless schedule', 'Strict schedule'],
        st: [['Reads from another transaction', `${rf.map((x) => `- ${x}.`).join('\n')}`], ['Operations on uncommitted values', c.note.length ? c.note.map((x) => `- ${x}`).join('\n') : 'There is none: before each read or write of an item, the last writer of this item has committed.'],
          ['Classify', nm.map((x, j) => `- ${cap(x.split(' (')[0])}: ${yes[j] ? 'yes' : 'no'}. ${why[j]}`).join('\n')]],
        pit: ['Strict implies cascadeless, and cascadeless implies recoverable. The reverse directions do not hold.'],
        // Second test, by positions.
        chk: () => {
          const at = (t) => S.findIndex((o) => o.a === 'C' && o.t === t)
          let q = 3
          S.forEach((o, j) => { if (o.a === 'C') return; const p = S.slice(0, j).filter((x) => x.a === 'W' && x.x === o.x).at(-1); if (!p || p.t === o.t) return; if (at(p.t) > j) q = Math.min(q, o.a === 'W' ? 2 : 1); if (o.a === 'R' && at(p.t) > at(o.t)) q = 0 })
          return q === lv && readers.length > 0
        },
      }
    }
    return { mcq: null }
  },
})
pool({
  id: 'db-pool-cc', s, tp: 'transactions', m: 1, w: 1, tpl: 'db.ccproto', tags: ['2pl', 'locking', 'deadlock-prevention', 'timestamp'], basis: ['cse-2016-1-cs-51', 'cse-2017-1-cs-42', 'cse-2024-2-cs-17', 'cse-2019-cs-11'],
  stem: 'Which of the following statements about concurrency control is/are TRUE? (2PL is two-phase locking. In strict 2PL a transaction keeps all its exclusive locks until it commits or aborts. In rigorous 2PL it keeps all its locks until then.)',
  idea: '2PL orders transactions by their lock points and can deadlock. Timestamp ordering fixes the order in advance and never waits, so it cannot deadlock but may restart transactions.',
  items: [
    ['Every schedule allowed by basic 2PL is conflict serialisable.', true, 'The order of the lock points (the last lock acquired by each transaction) is an equivalent serial order.'],
    ['Every conflict serialisable schedule can be produced by 2PL.', false, '2PL is sufficient but not necessary. Some conflict serialisable schedules need a lock after an unlock.'],
    ['Basic 2PL can lead to a deadlock.', true, 'Two transactions can each hold a lock that the other one needs.'],
    ['Strict 2PL is free from deadlock.', false, 'It only delays the release of exclusive locks. Two transactions can still wait for each other.'],
    ['Basic 2PL avoids cascading rollbacks.', false, 'A transaction may release an exclusive lock before it commits, and another one may read the uncommitted value.'],
    ['Strict 2PL avoids cascading rollbacks.', true, 'Written items stay locked until the commit, so uncommitted values are never read.'],
    ['Under rigorous 2PL, transactions can be serialised in the order in which they commit.', true, 'All locks are kept until the commit, so conflicting operations of two transactions follow the commit order.'],
    ['In 2PL a transaction may acquire a new lock after it has released one, if the new lock is a shared lock.', false, 'After the first release the shrinking phase begins, and no lock of any mode may be acquired.'],
    ['Basic timestamp ordering is free from deadlock.', true, 'An operation is either executed or its transaction is rolled back. No transaction waits for a lock.'],
    ['Every schedule produced by basic timestamp ordering is recoverable.', false, 'A younger transaction may read an uncommitted value and commit before the writer commits.'],
    ['Basic timestamp ordering produces only conflict serialisable schedules.', true, 'All conflicting operations are executed in timestamp order.'],
    ['Thomas\' write rule ignores some outdated writes instead of rolling back the transaction.', true, 'If a younger transaction has already written the item and none has read it, the older write would be overwritten anyway.'],
    ['A transaction can hold an exclusive lock on an item while another transaction holds a shared lock on it.', false, 'An exclusive lock is compatible with no other lock.'],
    ['If all transactions lock the items they need in the same fixed order, no deadlock can occur.', true, 'A cycle of waiting transactions would need someone to ask for an earlier item after a later one.'],
    ['In the wait-die scheme, an older transaction that needs an item locked by a younger one is rolled back.', false, 'In wait-die the older one waits. A younger requester is rolled back.'],
    ['In the wound-wait scheme, an older transaction that needs an item locked by a younger one makes the younger one roll back.', true, 'The older one "wounds" the younger one. A younger requester waits.'],
    ['Conservative 2PL, in which a transaction locks all its items before it starts, is free from deadlock.', true, 'A transaction holds no lock while it waits for its set of locks.'],
    ['A cycle in the wait-for graph means that the transactions on the cycle are deadlocked.', true, 'Each of them waits for a lock held by the next one, so none can go on.'],
  ],
})
/** Basic timestamp ordering with RTS and WTS. */
function tso(S, ts, thomas) {
  const R_ = {}
  const W_ = {}
  const dead = new Set()
  const log = S.map((o) => {
    if (dead.has(o.t)) return { o, res: 'skipped', why: `$T_${o.t}$ is already rolled back` }
    const [rt, wt] = [R_[o.x] ?? 0, W_[o.x] ?? 0]
    const me = ts[o.t]
    if (o.a === 'R') {
      if (me < wt) { dead.add(o.t); return { o, res: 'rollback', why: `$${me} < WTS(${o.x}) = ${wt}$` } }
      R_[o.x] = Math.max(rt, me)
      return { o, res: 'executed', why: `$RTS(${o.x}) = ${R_[o.x]}$` }
    }
    if (me < rt) { dead.add(o.t); return { o, res: 'rollback', why: `$${me} < RTS(${o.x}) = ${rt}$` } }
    if (me < wt) { if (thomas) return { o, res: 'ignored', why: `$${me} < WTS(${o.x}) = ${wt}$: outdated write` }; dead.add(o.t); return { o, res: 'rollback', why: `$${me} < WTS(${o.x}) = ${wt}$` } }
    W_[o.x] = me
    return { o, res: 'executed', why: `$WTS(${o.x}) = ${me}$` }
  })
  return { log, dead }
}
F({
  id: 'db-tso', s, tp: 'transactions', m: 2, w: 0.9, lv: 3, tpl: 'db.ccproto', tags: ['timestamp ordering', 'timestamp', 'schedules', 'transactions'], basis: ['cse-2017-1-cs-42', 'cse-2010-cs-20', 'cse-2024-2-cs-17'],
  gen(r) {
    for (let i = 0; i < 3000; i++) {
      const msq = r.bool(0.5)
      const n = msq ? 4 : 3
      const ts = [0, ...r.shuffle(range(1, n).map((x) => x * 10))]
      const thomas = r.bool(0.35)
      const S = []
      let g = 0
      while (S.length < (msq ? 9 : r.int(8, 9)) && g++ < 200) { const o = { t: r.int(1, n), a: r.bool(0.5) ? 'W' : 'R', x: r.pick(['X', 'Y', 'Z']) }; if (!S.some((q) => q.t === o.t && q.x === o.x && (q.a === o.a || q.a === 'W'))) S.push(o) }
      const { log, dead } = tso(S, ts, thomas)
      const ig = log.filter((x) => x.res === 'ignored').length
      const ex = log.filter((x) => x.res === 'executed').length
      if (!dead.size || dead.size === n || uniq(S.map((o) => o.t)).length < n || (thomas && !ig) || !log.some((x) => x.res === 'skipped')) continue
      const rows = log.map((x, j) => [j + 1, `$${op(x.o)}$`, ts[x.o.t], x.res, x.why])
      return {
        t: `The basic timestamp ordering protocol${thomas ? " with Thomas' write rule" : " (without Thomas' write rule)"} runs these requests in the given order. $R_i(X)$ and $W_i(X)$ are a read and a write of item $X$ by transaction $T_i$.\n\n${S.map((o) => `$${op(o)}$`).join('; ')}\n\nThe timestamps are ${range(1, n).map((t) => `$TS(T_${t}) = ${ts[t]}$`).join(', ')}. A smaller timestamp means an older transaction. At the start, all read and write timestamps of the items are 0. A transaction that is rolled back is not restarted, its remaining requests are skipped, and the read and write timestamps that it has set stay as they are. Cascading rollbacks are not considered.\n\n${msq ? 'Which of the following transactions is/are rolled back?' : `The number of read and write requests that are executed ${thomas ? '(not skipped, not rejected and not ignored) ' : '(not skipped and not rejected) '}is ______.`}`,
        ...(msq ? { keep: true, msq: range(1, 4).map((t) => { const e = log.find((x) => x.o.t === t && x.res === 'rollback'); return [`$T_${t}$`, dead.has(t), e ? `$${op(e.o)}$ comes too late: ${e.why}.` : 'All its requests pass the test.'] }) } : { nat: ex }),
        ap: 'Keep RTS and WTS for each item. A read needs TS ≥ WTS. A write needs TS ≥ RTS and TS ≥ WTS. Otherwise the transaction is rolled back.',
        con: ['Timestamp ordering', 'Read and write timestamps', ...(thomas ? ["Thomas' write rule"] : ['Rollback'])],
        st: [['The tests', `- $R_i(X)$: roll back if $TS(T_i) < WTS(X)$. Else execute and set $RTS(X) = \\max(RTS(X), TS(T_i))$.\n- $W_i(X)$: roll back if $TS(T_i) < RTS(X)$. ${thomas ? 'If $TS(T_i) < WTS(X)$, ignore the write.' : 'Roll back also if $TS(T_i) < WTS(X)$.'} Else execute and set $WTS(X) = TS(T_i)$.`], ['Run the requests', tbl(['Step', 'Request', 'TS', 'Result', 'Reason or new value'], rows)], ['Result', `Rolled back: ${and([...dead].sort().map((t) => `$T_${t}$`))}. Executed: ${ex} of ${S.length} requests${ig ? `; ignored: ${ig}` : ''}.`]],
        pit: ['RTS is the largest timestamp of any reader, not the timestamp of the last reader.'],
        chk: () => {
          const H = []
          const out = new Set()
          let c = 0
          for (const o of S) {
            if (out.has(o.t)) continue
            const later = H.filter((h) => h.x === o.x && ts[h.t] > ts[o.t])
            if (o.a === 'R' ? later.some((h) => h.a === 'W') : later.some((h) => h.a === 'R')) { out.add(o.t); continue }
            if (o.a === 'W' && later.length) { if (!thomas) out.add(o.t); continue }
            H.push(o)
            c++
          }
          return msq ? [...out].sort().join() === [...dead].sort().join() : c
        },
      }
    }
    return { mcq: null }
  },
})
F({
  id: 'db-log', s, tp: 'transactions', m: 2, w: 1.1, lv: 3, tpl: 'db.log', tags: ['recovery', 'log', 'undo-redo', 'checkpoint'], basis: ['cse-2015-2-cs-46', 'cse-2021-1-cs-13'],
  gen(r) {
    for (let i = 0; i < 4000; i++) {
      const n = r.pick([4, 4, 5])
      const items = ['A', 'B', 'C', 'D']
      const init = Object.fromEntries(items.map((x) => [x, r.int(2, 20) * 5]))
      const val = { ...init }
      const own = {}
      const L = []
      const live = new Set()
      const done = new Set()
      let next = 1
      let ck = -1
      let g = 0
      while (g++ < 60 && L.length < 17) {
        const a = r.next()
        if (next <= n && (a < 0.25 || !live.size)) { live.add(next); L.push({ k: 'start', t: next++ }) } else if (a < 0.7 && live.size) {
          const t = r.pick([...live])
          const x = r.pick(items)
          if (own[x] && own[x] !== t) continue
          const v = r.int(2, 24) * 5
          if (v === val[x]) continue
          own[x] = t
          L.push({ k: 'w', t, x, o: val[x], v })
          val[x] = v
        } else if (a < 0.85 && live.size) {
          const t = r.pick([...live])
          if (!L.some((e) => e.k === 'w' && e.t === t)) continue
          live.delete(t)
          done.add(t)
          for (const x of items) if (own[x] === t) delete own[x]
          L.push({ k: 'commit', t })
        } else if (ck < 0 && L.length > 5 && live.size) { ck = L.length; L.push({ k: 'ck', L: [...live].sort() }) }
      }
      if (ck < 0 || next <= n || L.length > 17 || !['commit', 'w'].includes(L.at(-1).k)) continue
      const idx = (t) => L.findIndex((e) => e.k === 'commit' && e.t === t)
      const redo = [...done].filter((t) => idx(t) > ck).sort()
      const none = [...done].filter((t) => idx(t) < ck).sort()
      const undo = [...live].sort()
      if (!redo.length || !undo.length || !none.length || undo.some((t) => !L.some((e) => e.k === 'w' && e.t === t))) continue
      // Recovery from the state on disk at the checkpoint, then redo forwards and undo backwards.
      const st = { ...init }
      L.slice(0, ck).forEach((e) => { if (e.k === 'w') st[e.x] = e.v })
      L.slice(ck).forEach((e) => { if (e.k === 'w' && redo.includes(e.t)) st[e.x] = e.v })
      ;[...L].reverse().forEach((e) => { if (e.k === 'w' && undo.includes(e.t)) st[e.x] = e.o })
      const line = (e) => (e.k === 'start' ? `<T${e.t} start>` : e.k === 'commit' ? `<T${e.t} commit>` : e.k === 'ck' ? `<checkpoint {${e.L.map((t) => `T${t}`).join(', ')}}>` : `<T${e.t}, ${e.x}, ${e.o}, ${e.v}>`)
      const N = (xs) => (xs.length ? xs.map((t) => `$T_${t}$`).join(', ') : 'none')
      const opt = (u, d) => `Undo: ${N([...u].sort())}. Redo: ${N([...d].sort())}.`
      const used = items.filter((x) => L.some((e) => e.x === x))
      const mcq = r.bool(0.45)
      // Each redone transaction must have a write after the checkpoint, or "changes missing on disk" would not fit it.
      if (mcq && redo.some((t) => !L.slice(ck).some((e) => e.k === 'w' && e.t === t))) continue
      const ans = sum(used.map((x) => st[x]))
      return {
        t: `A database system uses undo/redo recovery with immediate updates and strict two-phase locking. A log record \`<T, X, old, new>\` means that transaction T changed item X from the value old to the value new. At a checkpoint all changed blocks are written to disk, and the active transactions are listed. The system crashes just after the last record of this log.\n\n${code(L.map((e, j) => `${String(j + 1).padStart(2)}  ${line(e)}`).join('\n'), 'text')}\n\n${mcq ? 'Recovery redoes only the committed transactions that may have changes missing on disk. Which transactions are undone and which are redone?' : `After recovery, the sum of the values of ${and(used)} is ______.`}`,
        ...(mcq ? { mcq: { c: [opt(undo, redo), 'Undo the transactions without a commit record. Redo those that committed after the checkpoint.'], w: r.shuffle([
          [opt(undo, [...redo, ...none]), `${N(none)} committed before the checkpoint, so all changes are already on disk.`],
          [opt(redo, undo), 'Undo and redo are swapped. A transaction with a commit record must not be undone.'],
          [opt(undo.filter((t) => L[ck].L.includes(t)), redo), 'A transaction that started after the checkpoint and did not commit must be undone as well.'],
          [opt(undo, redo.filter((t) => L[ck].L.includes(t))), 'A transaction that started and committed after the checkpoint must be redone as well.'],
          [opt([...undo, ...redo.slice(0, 1)], redo.slice(1)), `$T_${redo[0]}$ has a commit record in the log, so its changes must stay.`],
          [opt([], redo), 'The changes of uncommitted transactions may already be on disk, so they must be undone.'],
        ]) } } : { nat: ans }),
        ap: 'Look for commit records. No commit record: undo with the old values. Commit after the checkpoint: redo with the new values, since its later writes may not be on disk. Commit before the checkpoint: nothing to do.',
        con: ['Log-based recovery', 'Checkpoint', 'Undo and redo'],
        st: [['Sort the transactions', `- Committed before the checkpoint, nothing to do: ${N(none)}.\n- Committed after the checkpoint, redo: ${N(redo)}.\n- No commit record, undo: ${N(undo)}.`],
          ['Apply redo and undo', used.map((x) => { const c = L.filter((e) => e.x === x && done.has(e.t)).at(-1); return `- ${x}: ${c ? `the last committed write is by $T_${c.t}$, so the value is ${st[x]}.` : `only uncommitted transactions wrote it, so it gets its old value ${st[x]}.`}` }).join('\n')],
          ['Result', mcq ? opt(undo, redo) : `$${used.map((x) => st[x]).join(' + ')} = ${ans}$.`]],
        pit: ['A transaction that is active at the checkpoint can still commit later. The commit record decides, not the list in the checkpoint record.'],
        chk: () => {
          const v = { ...init }
          L.forEach((e) => { if (e.k === 'w' && done.has(e.t)) v[e.x] = e.v })
          return mcq ? used.every((x) => v[x] === st[x]) : sum(used.map((x) => v[x]))
        },
      }
    }
    return { mcq: null }
  },
})
F({
  id: 'db-cascade', s, tp: 'sql', m: 2, w: 1.4, tpl: 'db.integrity', tags: ['foreign-key', 'on-delete-cascade', 'referential-integrity', 'deletion'], basis: ['cse-2017-2-cs-19', 'cse-2021-2-cs-6', 'cse-2014-1-cs-22'],
  gen(r) {
    const con = ['Foreign key', 'ON DELETE CASCADE', 'Referential integrity']
    if (r.bool(0.5)) {
      for (;;) {
        const n = r.int(8, 10)
        const ids = r.shuffle(range(1, n))
        const par = {}
        ids.forEach((x, i) => { par[x] = i === 0 ? null : r.bool(0.12) ? null : ids[r.int(Math.max(0, i - 4), i - 1)] })
        const kids = (x) => ids.filter((y) => par[y] === x).sort((a, b) => a - b)
        const sub = (x) => [x, ...kids(x).flatMap(sub)]
        const d = r.pick(ids.filter((x) => par[x] !== null))
        const D = sub(d)
        if (D.length < 4 || D.length > n - 2) continue
        const lv = []
        for (let c = [d]; c.length; c = c.flatMap(kids)) lv.push(c)
        const [Tn, a, b, st] = r.pick([['Emp', 'eid', 'mgr', 'an employee and the manager'], ['Folder', 'fid', 'parent', 'a folder and its parent folder'], ['Part', 'pno', 'usedin', 'a part and the part in which it is used'], ['Topic', 'tid', 'after', 'a topic and the topic that comes before it'], ['R', 'A', 'C', '']])
        const rows = r.shuffle(ids).map((x) => [x, par[x]])
        const left = r.bool(0.4)
        const tab = { [Tn]: { cols: [a, b], rows, type: { [a]: 'INTEGER PRIMARY KEY' }, extra: `FOREIGN KEY (${b}) REFERENCES ${Tn}(${a}) ON DELETE CASCADE` } }
        return {
          t: `In the table \`${Tn}(${a}, ${b})\`, \`${a}\` is the primary key and \`${b}\` is a foreign key that refers to \`${a}\` of the same table with ON DELETE CASCADE.${st ? ` A row holds ${st}.` : ''} The table has these rows.\n\n${tbl([a, b], rows.map((x) => x.map(nul)))}\n\nThe row with ${a} = ${d} is deleted. ${left ? 'The number of rows that remain in the table is ______.' : 'The number of other rows that are deleted as a result, not counting this row, is ______.'}`,
          nat: left ? n - D.length : D.length - 1,
          ap: 'Delete level by level: first the rows that refer to the deleted key, then the rows that refer to those, until no row refers to a deleted key.',
          con,
          st: [['First level', `Rows with ${b} = ${d}: ${a} ${and(lv[1])}.`], ['Next levels', lv.slice(2).length ? lv.slice(2).map((c, i) => `- Level ${i + 2}: rows that refer to one of ${lv[i + 1].join(', ')}: ${a} ${and(c)}.`).join('\n') : 'No row refers to one of these keys, so the process stops.'], ['Count', left ? `$${n} - ${D.length} = ${n - D.length}$ rows remain, because ${D.length} rows are gone together with the row ${a} = ${d}.` : `$${lv.slice(1).map((c) => c.length).join(' + ')} = ${D.length - 1}$ other rows are deleted.`]],
          pit: [`Only rows that refer to a deleted key are deleted. The row that ${d} itself refers to (${par[d]}) stays.`],
          chk: () => { const x = sqlRun(tab, `SELECT COUNT(*) FROM ${Tn}`, `DELETE FROM ${Tn} WHERE ${a} = ${d}`); return x ? (left ? x[0][0] : n - 1 - x[0][0]) : left ? n - D.length : D.length - 1 },
        }
      }
    }
    for (;;) {
      const [A, B, Cn, a, b, c] = r.pick([['Dept', 'Emp', 'Dependant', 'dno', 'eid', 'pid'], ['Author', 'Book', 'Copy', 'aid', 'bid', 'cno'], ['Customer', 'Orders', 'Item', 'cid', 'oid', 'ino'], ['Course', 'Test', 'Answer', 'cno', 'tno', 'sno']])
      const nA = r.int(3, 4), nB = r.int(5, 6), nC = r.int(6, 8)
      const RA = range(1, nA).map((x) => [x])
      const RB = range(1, nB).map((x) => [x * 10, r.int(1, nA)])
      const RC = range(1, nC).map((x) => [x * 100, r.pick(RB)[0]])
      const m1 = r.pick(['CASCADE', 'CASCADE', 'SET NULL'])
      const m2 = r.pick(['CASCADE', 'SET NULL'])
      const d = r.int(1, nA)
      const hb = RB.filter((x) => x[1] === d)
      const hc = RC.filter((x) => hb.some((y) => y[0] === x[1]))
      if (hb.length < 2 || hc.length < 2 || hb.length === nB) continue
      const cas = m1 === 'CASCADE'
      const del = 1 + (cas ? hb.length + (m2 === 'CASCADE' ? hc.length : 0) : 0)
      const nl = (cas ? 0 : hb.length) + (cas && m2 === 'SET NULL' ? hc.length : 0)
      const mode = nl && r.bool(0.5) ? 'null' : 'left'
      const tot = nA + nB + nC
      const ans = mode === 'null' ? nl : tot - del
      const tab = { [A]: { cols: [a], rows: RA, type: { [a]: 'INTEGER PRIMARY KEY' } }, [B]: { cols: [b, a], rows: RB, type: { [b]: 'INTEGER PRIMARY KEY' }, extra: `FOREIGN KEY (${a}) REFERENCES ${A}(${a}) ON DELETE ${m1}` }, [Cn]: { cols: [c, b], rows: RC, type: { [c]: 'INTEGER PRIMARY KEY' }, extra: `FOREIGN KEY (${b}) REFERENCES ${B}(${b}) ON DELETE ${m2}` } }
      return {
        t: `Consider the tables \`${A}(${a})\`, \`${B}(${b}, ${a})\` and \`${Cn}(${c}, ${b})\`. The first attribute of each table is its primary key. \`${B}.${a}\` is a foreign key to \`${A}\` with ON DELETE ${m1}, and \`${Cn}.${b}\` is a foreign key to \`${B}\` with ON DELETE ${m2}.\n\n${shows(tab)}\n\nThe statement \`DELETE FROM ${A} WHERE ${a} = ${d};\` is run. ${mode === 'null' ? 'The number of foreign key values that become NULL in the database is ______.' : 'The total number of rows that remain in the three tables is ______.'}`,
        nat: ans,
        ap: 'Follow the foreign keys from the deleted row. CASCADE deletes the referring rows and goes on from them. SET NULL only changes the foreign key value, so the chain stops there.',
        con: [...con, 'ON DELETE SET NULL'],
        st: [[`Rows of ${B}`, `${b} ${and(hb.map((x) => x[0]))} refer to ${a} = ${d}. With ON DELETE ${m1} ${cas ? 'they are deleted' : 'they stay, and their foreign key becomes NULL'}.`], [`Rows of ${Cn}`, cas ? `${c} ${and(hc.map((x) => x[0]))} refer to the deleted rows of ${B}. With ON DELETE ${m2} ${m2 === 'CASCADE' ? 'they are deleted too' : 'they stay, and their foreign key becomes NULL'}.` : `No row of ${B} is deleted, so nothing happens in ${Cn}.`], ['Count', `Deleted rows: ${del}. Foreign keys set to NULL: ${nl}. ${mode === 'null' ? `The answer is ${nl}.` : `Remaining rows: $${tot} - ${del} = ${ans}$.`}`]],
        pit: ['With SET NULL the row itself is not deleted, so its own referring rows are not touched.'],
        chk: () => { const x = sqlRun(tab, mode === 'null' ? `SELECT (SELECT COUNT(*) FROM ${B} WHERE ${a} IS NULL) + (SELECT COUNT(*) FROM ${Cn} WHERE ${b} IS NULL)` : `SELECT (SELECT COUNT(*) FROM ${A}) + (SELECT COUNT(*) FROM ${B}) + (SELECT COUNT(*) FROM ${Cn})`, `DELETE FROM ${A} WHERE ${a} = ${d}`); return x ? x[0][0] : ans },
      }
    }
  },
})

/* ── Indexing ── */
pool({
  id: 'db-pool-idx', s, tp: 'indexing', m: 1, w: 2, tpl: 'db.idxtype', tags: ['dense-index', 'clustered index', 'secondary index', 'hashing', 'range query'], basis: ['cse-2013-cs-15', 'cse-2015-1-cs-24', 'cse-2024-2-cs-16', 'cse-2026-2-cs-36'],
  stem: 'Which of the following statements about file organisation and indexes is/are TRUE? (A clustering index is an index on the attribute by which the data file is physically ordered. A dense index has an entry for every search-key value in the file, and a sparse index has entries for only some of them.)',
  idea: 'Ask whether the data file is sorted on the search key. Only then can index entries be left out, and only then do records with near keys lie in the same blocks.',
  items: [
    ['A data file can have at most one clustering index.', true, 'The records can be physically ordered in only one way.'],
    ['A data file can have several secondary indexes.', true, 'A secondary index does not fix the order of the records, so any number of them is possible.'],
    ['An index on an attribute by which the data file is not ordered can be sparse at its lowest level.', false, 'Records with values that have no entry could not be found, because they may lie in any block.'],
    ['A sparse index on the ordering key of a file needs only one entry for each data block.', true, 'The entry for the block with the largest key not above the wanted key leads to the right block.'],
    ['A hash index is a good choice for range queries such as 10 ≤ x ≤ 50.', false, 'A hash function scatters neighbouring key values over different buckets.'],
    ['A B+ tree index supports both equality search and range search.', true, 'A search goes down to a leaf, and the linked leaves are then read in key order.'],
    ['For an equality search on a key, a static hash index without overflow buckets needs one access to a bucket.', true, 'The hash function gives the bucket address directly.'],
    ['In a multilevel index, the levels above the first one can be sparse.', true, 'Each lower index level is itself a file ordered on the search key, so one entry for each block is enough.'],
    ['A dense index always takes less space than a sparse index on the same file and the same key.', false, 'A dense index has at least as many entries as a sparse one.'],
    ['For a range query that returns many records, a clustering index usually reads fewer data blocks than a secondary index on the same attribute would.', true, 'With a clustering index the wanted records lie in neighbouring blocks. With a secondary index each record may be in another block.'],
    ['Insertion into a file kept in sorted order may need records to be moved or an overflow block to be used.', true, 'The new record has a fixed place in the order, and the block may be full.'],
    ['In a heap file without an index, a search for a record with a given key reads half of the blocks on average, if the record exists and all positions are equally likely.', true, 'The file is read block by block until the record is found, which is about $b/2$ blocks of $b$.'],
    ['Adding an index on an attribute makes every insertion into the table faster.', false, 'Each index must be updated as well, so insertions become slower.'],
    ['A primary index is built on the ordering key field of the file, which has a different value for each record.', true, 'That is the definition: the file is ordered on a field that is a key.'],
    ['Binary search can be used on the blocks of a heap file.', false, 'Records of a heap file are in no order, so only a linear search is possible.'],
    ['In an unspanned organisation, a record is never split over two blocks.', true, 'Space that is left at the end of a block and is too small for a record stays unused.'],
  ],
})
pool({
  id: 'db-pool-bp', s, tp: 'indexing', m: 1, w: 1.7, tpl: 'db.bpfacts', tags: ['b-plus-tree', 'b-tree', 'range query', 'order'], basis: ['cse-2015-2-cs-6', 'cse-2016-2-cs-21', 'cse-2019-cs-14', 'cse-2024-1-cs-11'],
  stem: 'Which of the following statements about B and B+ trees is/are TRUE? (All data pointers of a B+ tree are in the leaves.)',
  idea: 'Both trees are balanced and keep each node except the root at least about half full. In a B+ tree the inner keys only guide the search; all records are reached through the linked leaves.',
  items: [
    ['All leaves of a B+ tree are at the same distance from the root.', true, 'The tree grows only at the root, by a split, so all paths have the same length.'],
    ['In a B+ tree a key that is stored in an internal node may also appear in a leaf.', true, 'A key copied up from a leaf split stays in the leaf as well.'],
    ['In a B tree every search must go down to a leaf.', false, 'In a B tree the internal nodes also hold data pointers, so a search can end earlier.'],
    ['In a B+ tree every successful search goes down to a leaf.', true, 'Only the leaves hold the data pointers.'],
    ['With equal block, key and pointer sizes, an internal node of a B+ tree can hold at least as many keys as an internal node of a B tree.', true, 'An internal B+ tree node has no data pointers, so there is more room for keys and child pointers.'],
    ['A split of a leaf in a B+ tree always increases the height of the tree.', false, 'The height grows only if the splits go up to the root and the root itself is split.'],
    ['The height of a B+ tree increases only when the root is split.', true, 'A new root above the two halves is the only way to get a new level.'],
    ['The root of a B+ tree must be at least half full, like all other nodes.', false, 'The root is an exception: as an internal node it may have only two children.'],
    ['The linked list of leaves lets a B+ tree answer a range query without going back to internal nodes.', true, 'After the first leaf is found, the next leaves are reached by the leaf pointers.'],
    ['When an internal node of a B+ tree is split, the middle key is moved up and does not stay in either half.', true, 'Inner keys only separate subtrees, so no copy is needed. Only a leaf split copies a key.'],
    ['When a leaf of a B+ tree is split, the key sent to the parent is removed from the leaves.', false, 'It is copied up. The key must stay in a leaf, because the data pointer is there.'],
    ['For the same number of keys, a larger order of the B+ tree can never lead to a larger minimum possible height.', true, 'More children for each node means that each level can cover at least as many keys.'],
    ['Deleting a key from a B+ tree can never reduce its height.', false, 'If the last two children of the root are merged, the root is removed and the height falls by one.'],
    ['A B+ tree is mostly used for disk files because its large fan-out keeps the number of block accesses for a search small.', true, 'One node fills a block, so the height is only a few levels even for millions of keys.'],
    ['A B+ tree on n keys can have a height of about n in the worst case.', false, 'Each node except the root is about half full or more, so the height is $O(\\log n)$.'],
    ['The keys in the leaves of a B+ tree, read from left to right, are in sorted order.', true, 'Each leaf is sorted and all keys of a leaf are smaller than those of the next leaf.'],
  ],
})
/* B+ tree with at most p child pointers in an internal node and p - 1 keys in a leaf. */
const LK = (p) => Math.ceil(p / 2)
const IK = (p) => Math.ceil((p - 1) / 2)
function bpInsert(root, key, p, ev_ = []) {
  const go = (n) => {
    if (!n.c) {
      const ks = [...n.k, key].sort((a, b) => a - b)
      if (ks.length < p) return [{ k: ks }]
      const [a, b] = [ks.slice(0, LK(p)), ks.slice(LK(p))]
      ev_.push(`the leaf [${ks.join(', ')}] is too full: split into [${a.join(', ')}] and [${b.join(', ')}], and copy ${b[0]} up`)
      return [{ k: a }, { k: b }, b[0]]
    }
    let i = 0
    while (i < n.k.length && key >= n.k[i]) i++
    const q = go(n.c[i])
    if (q.length === 1) return [{ k: n.k, c: n.c.map((x, j) => (j === i ? q[0] : x)) }]
    const ks = [...n.k.slice(0, i), q[2], ...n.k.slice(i)]
    const cs = [...n.c.slice(0, i), q[0], q[1], ...n.c.slice(i + 1)]
    if (ks.length < p) return [{ k: ks, c: cs }]
    const h = IK(p)
    ev_.push(`the internal node [${ks.join(', ')}] is too full: move ${ks[h]} up and split into [${ks.slice(0, h).join(', ')}] and [${ks.slice(h + 1).join(', ')}]`)
    return [{ k: ks.slice(0, h), c: cs.slice(0, h + 1) }, { k: ks.slice(h + 1), c: cs.slice(h + 1) }, ks[h]]
  }
  const q = go(root)
  if (q.length === 1) return q[0]
  return { k: [q[2]], c: [q[0], q[1]] }
}
/** Second version: explicit path, nodes changed in place. */
function bpAlt(keys, p) {
  let root = { k: [], c: null }
  for (const x of keys) {
    const path = []
    let n = root
    while (n.c) { path.push(n); n = n.c[n.k.filter((y) => y <= x).length] }
    n.k.push(x)
    n.k.sort((a, b) => a - b)
    while (n.k.length > p - 1) {
      const right = { k: null, c: null }
      let up
      if (n.c) { const h = IK(p); up = n.k[h]; right.k = n.k.splice(h); right.k.shift(); right.c = n.c.splice(h + 1) } else { right.k = n.k.splice(LK(p)); up = right.k[0] }
      const par = path.pop()
      if (!par) { root = { k: [up], c: [n, right] }; break }
      const i = par.c.indexOf(n)
      par.k.splice(i, 0, up)
      par.c.splice(i + 1, 0, right)
      n = par
    }
  }
  return root
}
const nodesOf = (n) => [n, ...(n.c ?? []).flatMap(nodesOf)]
const hOf = (n) => (n.c ? 1 + hOf(n.c[0]) : 1)
const bpScene = (n, id = 'r') => ({ id, label: n.k.join(' | '), ...(n.c ? { children: n.c.map((x, i) => bpScene(x, `${id}${i}`)) } : {}) })
const flat = (n) => (n.c ? { k: n.k, c: n.c.map(flat) } : { k: n.k })
const lvls = (n) => { const out = []; for (let L = [n]; L.length; L = L.flatMap((x) => x.c ?? [])) out.push(L); return out }
const words = (n) => lvls(n).map((L, i, a) => `- ${i === 0 ? 'Root' : i === a.length - 1 ? 'Leaves' : `Level ${i + 1}`}: ${L.map((x) => `[${x.k.join(', ')}]`).join(' ')}`).join('\n')
function bpFig(n) {
  const L = lvls(n)
  const w = (x) => Math.max(1, x.k.length) * 34 + 8
  const pos = new Map()
  let x = 12
  const hh = 78
  for (const q of L.at(-1)) { pos.set(q, x + w(q) / 2); x += w(q) + 18 }
  for (let i = L.length - 2; i >= 0; i--) for (const q of L[i]) pos.set(q, (pos.get(q.c[0]) + pos.get(q.c.at(-1))) / 2)
  const o = []
  L.forEach((row, i) => row.forEach((q, j) => {
    const cx = pos.get(q)
    const y = 14 + i * hh
    const x0 = cx - w(q) / 2
    o.push(`<rect x="${x0}" y="${y}" width="${w(q)}" height="30"/>`)
    q.k.forEach((v, z) => { o.push(T(x0 + 21 + z * 34, y + 21, v)); if (z) o.push(`<line x1="${x0 + 4 + z * 34}" y1="${y}" x2="${x0 + 4 + z * 34}" y2="${y + 30}"/>`) })
    q.c?.forEach((c, z) => o.push(`<line x1="${x0 + 4 + z * 34}" y1="${y + 30}" x2="${pos.get(c)}" y2="${y + hh - 1}" marker-end="url(#ah)"/>`))
    if (i === L.length - 1 && row[j + 1]) o.push(`<line x1="${x0 + w(q)}" y1="${y + 15}" x2="${pos.get(row[j + 1]) - w(row[j + 1]) / 2 - 1}" y2="${y + 15}" marker-end="url(#ah)"/>`)
  }))
  return rawFig(Math.max(x - 6, 200), 14 + (L.length - 1) * hh + 44, 'B+ tree with linked leaves', o.join('\n'))
}
F({
  id: 'db-bp-insert', s, tp: 'indexing', m: 2, w: 1.8, lv: 3, tpl: 'db.bpinsert', tags: ['b-plus-tree', 'insertion', 'node-split', 'order'], basis: ['cse-2025-2-cs-47', 'cse-2025-1-cs-11', 'cse-2009-cs-44'],
  gen(r) {
    for (;;) {
      const p = r.pick([3, 4, 4, 5])
      const rule = `In this B+ tree an internal node has at most ${p} child pointers and a leaf holds at most ${p - 1} keys. When a leaf gets ${p} keys, the ${LK(p)} smallest keys stay in the left leaf, the others go to a new right leaf, and the smallest key of the right leaf is copied to the parent. When an internal node gets ${p} keys, the first ${IK(p)} keys stay in the left node, the next key moves up to the parent, and the rest go to a new right node. Keys are never moved to a sibling.`
      const fig = r.bool(0.55)
      const n = fig ? r.int(p + 3, p === 5 ? 13 : 10) : r.int(p + 4, p + 7)
      const all_ = r.sample(range(1, 24).map((x) => x * 4 + r.int(-1, 1)), n + (fig ? r.int(1, 2) : 0))
      if (uniq(all_).length < all_.length) continue
      const init = fig ? all_.slice(0, n) : []
      const add = fig ? all_.slice(n) : all_
      let t = { k: [] }
      for (const x of init) t = bpInsert(t, x, p)
      const start = t
      const steps = []
      let splits = 0
      for (const x of add) { const e = []; t = bpInsert(t, x, p, e); splits += e.length; steps.push([x, e]) }
      const N = nodesOf(t).length
      if (splits < (fig ? 1 : 3) || (fig && (hOf(start) < 2 || nodesOf(start).length > 11)) || hOf(t) < 2) continue
      const ask = r.pick([['nodes', N, 'The total number of nodes in the tree (root, internal nodes and leaves) after this is'], ['root', sum(t.k), `The sum of the keys in the root node after this is`], ['splits', splits, 'The number of node splits (leaves and internal nodes together) caused by this is'], ['inner', sum(nodesOf(t).filter((x) => x.c).map((x) => x.k.length)), 'The total number of keys stored in the non-leaf nodes (including the root) after this is']])
      if (fig && ask[0] === 'splits' && splits < 2) continue
      return {
        t: fig ? `${rule}\n\nThe figure shows the present tree. The ${add.length === 1 ? `key ${add[0]} is` : `keys ${add.join(' and then ')} are`} inserted. ${ask[2]} ______.` : `${rule}\n\nThe keys ${add.join(', ')} are inserted in this order into an empty tree. ${ask[2]} ______.`,
        nat: ask[1],
        ...(fig ? { fig: bpFig(start) } : {}),
        ap: 'Insert the keys one by one. After each insertion check the leaf first, then its parent, and so on up to the root. A leaf split copies a key up; an internal split moves a key up.',
        con: ['B+ tree insertion', 'Leaf split', 'Internal node split'],
        st: [['Insert the keys', steps.map(([x, e]) => `- Insert ${x}: ${e.length ? `${e.join('; then ')}.` : 'there is room in the leaf.'}`).join('\n')], ['Final tree', words(t)],
          ['Answer', { nodes: `Count the nodes level by level: $${lvls(t).map((L) => L.length).join(' + ')} = ${N}$.`, root: `The root holds ${and(t.k)}, so the sum is ${sum(t.k)}.`, splits: `The insertions caused ${splits} splits in all.`, inner: `The non-leaf nodes are ${nodesOf(t).filter((x) => x.c).map((x) => `[${x.k.join(', ')}]`).join(' ')}: ${ask[1]} keys.` }[ask[0]]]],
        an: { kind: 'tree', root: bpScene(t), title: 'Final B+ tree' },
        pit: ['After a leaf split the key that goes up must also stay in the right leaf. After an internal split it must not stay below.'],
        chk: () => {
          const a = bpAlt([...init, ...add], p)
          if (JSON.stringify(flat(a)) !== JSON.stringify(flat(t))) return -1
          return ask[0] === 'splits' ? nodesOf(a).length - nodesOf(start).length - (hOf(a) - hOf(start)) : ask[1]
        },
      }
    }
  },
})
F({
  id: 'db-bp-order', s, tp: 'indexing', m: 2, w: 1.4, lv: 3, tpl: 'db.bporder', tags: ['b-plus-tree', 'order', 'height', 'disk-blocks'], basis: ['cse-2015-3-cs-46', 'cse-2017-2-cs-49', 'cse-2020-cs-54', 'cse-2010-cs-18'],
  gen(r) {
    for (;;) {
      const B = r.pick([512, 1024, 2048, 4096])
      const K = r.pick([8, 9, 10, 12, 16, 20])
      const P = r.pick([4, 6, 7, 8])
      const D = r.pick([6, 7, 8, 9, 10])
      const p = Math.floor((B + K) / (P + K))
      const lf = Math.floor((B - P) / (K + D))
      if (lf * (K + D) + P === B - 0 && r.bool(0.7)) continue
      const N = r.int(2, 95) * r.pick([1000, 10000, 100000])
      const lv = []
      let x = Math.ceil(N / lf)
      lv.push(x)
      while (x > 1) { x = Math.ceil(x / p); lv.push(x) }
      const ask = r.pick(['order', 'leaf', 'levels', 'levels', 'max', 'blocks'])
      const h = r.pick([2, 3])
      const ans = { order: p, leaf: lf, levels: lv.length, max: p ** (h - 1) * lf, blocks: sum(lv) }[ask]
      if (lv.length < 3 || ans > 3e8 || (ask === 'blocks' && lv.length > 4)) continue
      const given = `A B+ tree index is built on a key of ${K} bytes. The block size is ${B} bytes, a pointer to a tree node (block pointer) takes ${P} bytes, and a pointer to a data record takes ${D} bytes. Each node is stored in one block. An internal node with $m$ child pointers has $m - 1$ keys. A leaf holds pairs of a key and a record pointer, and one block pointer to the next leaf. No other space is used in a node.`
      const S1 = ['Internal node', `$m \\cdot ${P} + (m - 1) \\cdot ${K} \\le ${B}$, so $${P + K}m \\le ${B + K}$ and $m = ${p}$.`]
      const S2 = ['Leaf node', `$n \\cdot (${K} + ${D}) + ${P} \\le ${B}$, so $n = \\lfloor ${B - P} / ${K + D} \\rfloor = ${lf}$.`]
      return {
        t: `${given} ${{ order: 'The largest possible number of child pointers in an internal node is', leaf: 'The largest possible number of keys in a leaf is', levels: `The file has ${N} records, and the index has one leaf entry for each record. The smallest possible number of levels of the tree, counting the root level and the leaf level, is`, max: `The largest number of records that can be indexed by a tree with exactly ${h} levels, counting the root level and the leaf level, is`, blocks: `The file has ${N} records, and the index has one leaf entry for each record. The smallest possible number of blocks in the whole index is` }[ask]} ______.`,
        nat: ans,
        ap: 'Write one inequality for an internal node and another one for a leaf. The two capacities are different, because a leaf stores record pointers and only one block pointer.',
        con: ['Order of a B+ tree', 'Leaf capacity', 'Number of levels'],
        st: ask === 'order' ? [S1, ['Check', `With ${p} pointers the node needs $${p * P + (p - 1) * K}$ bytes. With ${p + 1} it would need $${(p + 1) * P + p * K}$ bytes, which is more than ${B}.`]] : ask === 'leaf' ? [S2, ['Check', `With ${lf} keys the leaf needs $${lf * (K + D) + P}$ bytes. With ${lf + 1} it would need $${(lf + 1) * (K + D) + P}$ bytes, which is more than ${B}.`]] : [S1, S2,
          ask === 'max' ? ['Full tree', `With all nodes full there are $${p}${h === 3 ? '^2' : ''}$ leaves with ${lf} keys each: $${p}${h === 3 ? '^2' : ''} \\times ${lf} = ${ans}$ records.`] : ['Count from the leaves up', `The smallest tree has full nodes.\n\n${lv.map((b, i) => `- ${i === 0 ? `Leaves: $\\lceil ${N} / ${lf} \\rceil = ${b}$` : `Level above: $\\lceil ${lv[i - 1]} / ${p} \\rceil = ${b}$`}`).join('\n')}`],
          ...(ask === 'max' ? [] : [['Result', ask === 'levels' ? `One block is left after ${lv.length} levels, and this is the root. So there are ${lv.length} levels.` : `$${lv.join(' + ')} = ${ans}$ blocks.`]])],
        pit: ['An internal node has one more pointer than keys. A leaf has one record pointer for each key plus one pointer to the next leaf.'],
        chk: () => {
          let a = 0
          while ((a + 1) * P + a * K <= B) a++
          let b = 0
          while ((b + 1) * (K + D) + P <= B) b++
          if (ask === 'order') return a
          if (ask === 'leaf') return b
          if (ask === 'max') { let c = b; for (let i = 1; i < h; i++) c *= a; return c }
          let l = 1
          let cap_ = b
          while (cap_ < N) { cap_ *= a; l++ }
          if (ask === 'levels') return l
          let tot = 0
          for (let y = Math.floor((N + b - 1) / b); ; y = Math.floor((y + a - 1) / a)) { tot += y; if (y === 1) break }
          return tot
        },
      }
    }
  },
})
F({
  id: 'db-idx-blocks', s, tp: 'indexing', m: 2, w: 1.4, tpl: 'db.idxblocks', tags: ['blocking-factor', 'multilevel index', 'dense-index', 'disk-blocks'], basis: ['cse-2021-2-cs-21', 'cse-2023-cs-52', 'cse-2013-cs-15'],
  gen(r) {
    for (;;) {
      const B = r.pick([512, 1024, 2048, 4096])
      const Rz = r.pick([60, 100, 120, 150, 200, 250, 300])
      const K = r.pick([6, 8, 9, 10, 12, 16])
      const P = r.pick([4, 6, 7, 8])
      const N = r.int(3, 90) * r.pick([1000, 5000, 10000])
      const bf = Math.floor(B / Rz)
      const fo = Math.floor(B / (K + P))
      if (bf < 3) continue
      const blocks = Math.ceil(N / bf)
      const dense = r.bool(0.5)
      const ent = dense ? N : blocks
      const lv = [Math.ceil(ent / fo)]
      while (lv.at(-1) > 1) lv.push(Math.ceil(lv.at(-1) / fo))
      const ask = r.pick(['first', 'multi', 'access', 'binary', ...(dense ? [] : ['save'])])
      if (lv.length < 2 || (ask === 'binary' && Number.isInteger(Math.log2(lv[0])))) continue
      const bs = Math.ceil(Math.log2(lv[0]))
      const bf0 = Math.ceil(Math.log2(blocks))
      if (ask === 'save' && bf0 - bs - 1 < 1) continue
      const ans = { first: lv[0], multi: sum(lv), access: lv.length + 1, binary: bs + 1, save: bf0 - (bs + 1) }[ask]
      const BIN = 'Assume that a binary search on $b$ blocks reads $\\lceil \\log_2 b \\rceil$ blocks.'
      return {
        t: `A file has ${N} records of ${Rz} bytes each. The block size is ${B} bytes, and a record is never split over two blocks. ${dense ? 'The file is not ordered on the key attribute X. A secondary index on X has one entry for each record.' : 'The file is ordered on its key attribute X. A primary index on X has one entry for each data block.'} An index entry has a key of ${K} bytes and a pointer of ${P} bytes, and index entries are not split over blocks either. All blocks are filled as much as possible. ${{ first: 'The number of blocks in this single-level index is', multi: 'A multilevel index is made by building a sparse index with one entry for each block on top of each level, until a level fits into one block. The total number of index blocks in all levels is', access: 'A multilevel index is made by building a sparse index with one entry for each block on top of each level, until a level fits into one block. The number of block accesses needed to read a record with a given value of X, including the data block, is', binary: `The index has only this one level and is searched by binary search. ${BIN} The number of block accesses needed to read a record with a given value of X, including the data block, is`, save: `The index has only this one level. ${BIN} A record with a given value of X can be found by binary search on the data file, or by binary search on the index followed by one access to the data block. The number of block accesses saved by using the index is` }[ask]} ______.`,
        nat: ans,
        ap: `Find how many records and how many index entries fit into a block, rounding down. ${dense ? 'A dense index has as many entries as records.' : 'A sparse primary index has as many entries as data blocks.'} Then round the block counts up.`,
        con: ['Blocking factor', dense ? 'Dense secondary index' : 'Sparse primary index', 'Multilevel index'],
        st: [['Data file', `$\\lfloor ${B} / ${Rz} \\rfloor = ${bf}$ records fit into a block, so the file has $\\lceil ${N} / ${bf} \\rceil = ${blocks}$ blocks.${dense ? ' The number of entries does not depend on this, because the index is dense.' : ''}`],
          ['First index level', `An entry takes $${K} + ${P} = ${K + P}$ bytes, so $\\lfloor ${B} / ${K + P} \\rfloor = ${fo}$ entries fit into a block. There are ${ent} entries, one for each ${dense ? 'record' : 'data block'}: $\\lceil ${ent} / ${fo} \\rceil = ${lv[0]}$ blocks.`],
          ...(ask === 'multi' || ask === 'access' ? [['Higher levels', lv.slice(1).map((b, i) => `- Level ${i + 2}: $\\lceil ${lv[i]} / ${fo} \\rceil = ${b}$`).join('\n')]] : []),
          ['Result', { first: `The index has **${lv[0]}** blocks.`, multi: `$${lv.join(' + ')} = ${ans}$ blocks.`, access: `One block is read in each of the ${lv.length} levels, and then the data block: $${lv.length} + 1 = ${ans}$.`, binary: `$\\lceil \\log_2 ${lv[0]} \\rceil + 1 = ${bs} + 1 = ${ans}$.`, save: `Without the index: $\\lceil \\log_2 ${blocks} \\rceil = ${bf0}$. With the index: $\\lceil \\log_2 ${lv[0]} \\rceil + 1 = ${bs + 1}$. The difference is ${ans}.` }[ask]]],
        pit: ['Do not divide the total number of bytes by the block size. Records and entries are not split, so round down for each block first.'],
        chk: () => {
          let nb = 0
          for (let left = N; left > 0; left -= bf) nb++
          let e = 0
          for (let left = dense ? N : nb; left > 0; left -= fo) e++
          const c = (x) => { let q = 0; while (2 ** q < x) q++; return q }
          let tot = e
          let l = 1
          for (let y = e; y > 1; l++) { y = Math.floor((y - 1) / fo) + 1; tot += y }
          return { first: e, multi: tot, access: l + 1, binary: c(e) + 1, save: c(nb) - c(e) - 1 }[ask]
        },
      }
    }
  },
})
