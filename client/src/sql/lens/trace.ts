/*
  How a SELECT reaches its answer, in the order SQL gives it its meaning: FROM
  and joins, WHERE, GROUP BY, HAVING, windows, SELECT, DISTINCT, ORDER BY, LIMIT.

  Every table, truth value, group and frame is asked of PostgreSQL itself, by
  running pieces of the reader's own statement with the address of each row
  (ctid) beside it. At the end the pieces must give exactly the rows the whole
  statement gives; if they do not, there is no trace. Everything happens in a
  transaction that is rolled back.
*/
import { calls, parseQuery, subqueries, windowSpec, type Body, type Query, type Select, type Source } from './parse.ts'

export type Cell = string | null
export interface Rows {
  cols: string[]
  rows: Cell[][]
}
/** What the trace needs of a database. Every value comes as PostgreSQL prints it. */
export interface Db {
  rows: (sql: string) => Promise<Rows>
  exec: (sql: string) => Promise<void>
}
export type Truth = 't' | 'f' | 'u'
type At = [from: number, to: number]

export interface TraceSource extends Rows {
  name: string
  /** The table's own name, or the query it comes from. */
  body: string
  is: Source['is']
  at: At
}
/** A row after the joins: which row of every source it is made of; -1 where an outer join found none. */
export type Joined = number[]
export type Stage =
  | { op: 'cte'; at: At; name: string; table: Rows }
  | { op: 'rounds'; at: At; name: string; cols: string[]; all: boolean; rounds: Cell[][][] }
  | { op: 'join'; at: At; source: number; kind: Source['join']; on?: string; merged?: string[]; rows: Joined[] }
  | { op: 'sub'; at: At; in: 'where' | 'having' | 'select'; text: string; cols: string[]; rows?: Cell[][]; per?: Cell[][][] }
  | { op: 'where'; at: At; parts: string[]; values: Truth[][]; keep: Truth[] }
  | { op: 'group'; at: At; keys: string[]; groups: { key: Cell[]; rows: number[] }[]; aggs: { text: string; values: Cell[] }[] }
  | { op: 'having'; at: At; text: string; keep: Truth[] }
  | { op: 'window'; at: At; text: string; fn: string; partition: string[]; order: string[]; frame?: string; /** The rows of each partition in window order. */ parts: { key: Cell[]; rows: number[] }[]; frames: number[][]; values: Cell[] }
  | { op: 'select'; at: At; cols: string[]; rows: Cell[][]; /** Names or expressions of the grouped or joined rows; the row each one comes from. */ of: number[] }
  | { op: 'distinct'; at: At; on?: string; keep: number[] }
  | { op: 'order'; at: At; keys: string[]; rows: number[] }
  | { op: 'limit'; at: At; skip: number; rows: number[] }
  | { op: 'set'; at: At; kind: 'union' | 'intersect' | 'except'; all: boolean; left: Rows; right: Rows; /** Where each row of the answer stood: [0, i] left, [1, i] right. */ rows: [side: 0 | 1, i: number][] }

export interface Trace {
  sql: string
  from: TraceSource[]
  stages: Stage[]
  result: Rows
}

/** More than this many rows in one table make no picture. */
const MOST = 400
const ROUNDS = 40

class No extends Error {}
const truth = (v: Cell): Truth => (v === null ? 'u' : v === 'true' || v === 't' ? 't' : 'f')
const key = (r: Cell[]) => JSON.stringify(r)
const bag = (rows: Cell[][]) => rows.map(key).sort().join('\n')

/** The aggregates of PostgreSQL that a query may use without OVER. */
export const AGGREGATES: ReadonlySet<string> = new Set('count sum avg min max array_agg string_agg json_agg jsonb_agg json_object_agg jsonb_object_agg bool_and bool_or every bit_and bit_or stddev stddev_pop stddev_samp variance var_pop var_samp corr covar_pop covar_samp mode percentile_cont percentile_disc any_value'.split(' '))

class Tracer {
  readonly from: TraceSource[] = []
  readonly stages: Stage[] = []
  private readonly db: Db
  private n = 0
  constructor(db: Db) {
    this.db = db
  }

  /** Runs something that may fail without losing the transaction. */
  async attempt<T>(f: () => Promise<T>): Promise<T | undefined> {
    await this.db.exec('SAVEPOINT lens_try')
    try {
      const v = await f()
      await this.db.exec('RELEASE lens_try')
      return v
    } catch {
      await this.db.exec('ROLLBACK TO lens_try')
      return undefined
    }
  }

  /** WITH: each query becomes a table of its own name, so that the rest can read it. */
  async ctes(q: Query) {
    for (const c of q.ctes) {
      const cols = c.cols ? `(${c.cols})` : ''
      const rounds = q.recursive ? this.recursion(c.name, c.text) : undefined
      if (!rounds) {
        await this.db.exec(`CREATE TEMP TABLE ${c.name} ${cols} AS ${c.text}`)
        this.stages.push({ op: 'cte', at: c.at, name: c.name, table: await this.table(`SELECT * FROM ${c.name} ORDER BY ctid`) })
        continue
      }
      const { base, step, all } = rounds
      await this.db.exec(`CREATE TEMP TABLE ${c.name} ${cols} AS ${base}`)
      if (!all) await this.db.exec(`CREATE TEMP TABLE lens_seen AS SELECT DISTINCT * FROM ${c.name}; TRUNCATE ${c.name}; INSERT INTO ${c.name} TABLE lens_seen`)
      else await this.db.exec(`CREATE TEMP TABLE lens_seen AS TABLE ${c.name}`)
      await this.db.exec(`CREATE TEMP TABLE lens_next (LIKE ${c.name})`)
      const first = await this.table(`SELECT * FROM ${c.name} ORDER BY ctid`)
      const seen: Cell[][][] = [first.rows]
      for (;;) {
        await this.db.exec(`TRUNCATE lens_next; INSERT INTO lens_next ${all ? step : `SELECT * FROM (${step}) x EXCEPT SELECT * FROM lens_seen`}`)
        const { rows } = await this.table('SELECT * FROM lens_next ORDER BY ctid')
        if (!rows.length) break
        if (seen.length >= ROUNDS) throw new No(`the recursion takes more than ${ROUNDS} rounds`)
        seen.push(rows)
        await this.db.exec(`INSERT INTO lens_seen TABLE lens_next; TRUNCATE ${c.name}; INSERT INTO ${c.name} TABLE lens_next`)
      }
      await this.db.exec(`TRUNCATE ${c.name}; INSERT INTO ${c.name} TABLE lens_seen; DROP TABLE lens_seen, lens_next`)
      this.stages.push({ op: 'rounds', at: c.at, name: c.name, cols: first.cols, all, rounds: seen })
    }
  }

  recursion(name: string, text: string) {
    const q = parseQuery(text)
    if ('no' in q || q.body.t !== 'set' || q.body.op !== 'union' || q.ctes.length) return undefined
    const [a, b] = q.body.at
    if (!new RegExp(`\\b${name.replace(/\W/g, '')}\\b`, 'i').test(text.slice(b))) return undefined
    return { base: text.slice(0, a), step: text.slice(b), all: q.body.all }
  }

  async table(sql: string): Promise<Rows> {
    const r = await this.db.rows(sql)
    if (r.rows.length > MOST) throw new No(`a table has more than ${MOST} rows`)
    return r
  }

  async query(q: Query): Promise<Rows> {
    await this.ctes(q)
    if (q.body.t === 'select') return this.select(q, q.body)
    if (q.body.t === 'query') {
      if (q.order || q.limit || q.offset) throw new No('ORDER BY on a query in brackets is not shown')
      return this.query(q.body.q)
    }
    const out = await this.sets(q, q.body)
    return this.last(q, out, out.rows.map((_, i) => i))
  }

  /** UNION, INTERSECT, EXCEPT: both sides, then which rows remain. */
  async sets(q: Query, b: Body): Promise<Rows> {
    if (b.t !== 'set') return this.table(q.text.slice(b.at[0] - this.shift(q), b.at[1] - this.shift(q)))
    const [left, right] = [await this.sets(q, b.l), await this.sets(q, b.r)]
    const rows: [0 | 1, number][] = []
    const seen = new Set<string>()
    const count = new Map<string, number>()
    right.rows.forEach((r) => count.set(key(r), (count.get(key(r)) ?? 0) + 1))
    left.rows.forEach((r, i) => {
      const k = key(r)
      const there = count.get(k) ?? 0
      const take = b.op === 'union' || (b.op === 'intersect' ? there > 0 : there === 0)
      if (b.all && b.op !== 'union' && there > 0) count.set(k, there - 1)
      if (!take || (!b.all && seen.has(k))) return
      seen.add(k)
      rows.push([0, i])
    })
    if (b.op === 'union')
      right.rows.forEach((r, i) => {
        if (!b.all && seen.has(key(r))) return
        seen.add(key(r))
        rows.push([1, i])
      })
    this.stages.push({ op: 'set', at: b.at, kind: b.op, all: b.all, left, right, rows })
    return { cols: left.cols, rows: rows.map(([s, i]) => (s ? right : left).rows[i]) }
  }
  private shift = (q: Query) => this.offsets.get(q) ?? 0
  readonly offsets = new Map<Query, number>()

  /** ORDER BY and LIMIT over rows that are finished: the whole statement tells their order. */
  async last(q: Query, out: Rows, now: number[]): Promise<Rows> {
    if (!q.order && !q.limit && !q.offset) return out
    const [end] = [q.order, q.limit, q.offset].filter((x) => x).map((x) => x!.at[0]).sort((a, b) => a - b)
    const text = q.text.slice(0, end - this.shift(q))
    const body = text.slice(q.ctes.length ? q.ctes.at(-1)!.at[1] - this.shift(q) : 0)
    let rows = now
    const place = (sorted: Cell[][]) => {
      const free = new Map<string, number[]>()
      now.forEach((i) => free.set(key(out.rows[i]), [...(free.get(key(out.rows[i])) ?? []), i]))
      return sorted.map((r) => free.get(key(r))?.shift() ?? -1)
    }
    if (q.order) {
      rows = place((await this.table(`${body} ORDER BY ${q.order.text}`)).rows)
      this.stages.push({ op: 'order', at: q.order.at, keys: q.order.items, rows })
    }
    return { cols: out.cols, rows: (await this.limit(q, rows)).map((i) => out.rows[i]) }
  }

  async limit(q: Query, rows: number[]): Promise<number[]> {
    if (!q.limit && !q.offset) return rows
    const number = async (t?: string) => (t && t !== 'all' && t !== 'null' ? Number((await this.table(`SELECT (${t})::bigint`)).rows[0][0]) : undefined)
    const clause = q.limit?.text ?? ''
    // FETCH FIRST 3 ROWS ONLY is LIMIT 3; WITH TIES needs the order, so it is left out.
    const fetch = /^(?:first|next)\s+(.*?)\s*rows?\s+(only|with\s+ties)$/is.exec(clause)
    if (fetch && !/only/i.test(fetch[2])) throw new No('WITH TIES is not shown')
    const most = q.limit ? await number(fetch ? fetch[1] || '1' : clause) : undefined
    const skip = (await number(q.offset?.text.replace(/\s+rows?$/i, ''))) ?? 0
    const kept = rows.slice(skip, most === undefined ? undefined : skip + most)
    this.stages.push({ op: 'limit', at: (q.limit ?? q.offset)!.at, skip, rows: kept })
    return kept
  }

  async select(q: Query, s: Select): Promise<Rows> {
    const cut = s.window ? ` WINDOW ${s.window.text}` : ''
    const srcs = s.from?.items ?? []
    const ids: string[] = []
    const texts: string[] = []
    const find: Map<string, number>[] = []
    let from = ''
    let joined: Joined[] = [[]]

    /* FROM: every source as a table with row addresses */
    for (const [k, x] of srcs.entries()) {
      let body = x.body
      let id = `${x.name}.ctid`
      let alias = `${x.name}${x.cols ? `(${x.cols})` : ''}`
      const kind = x.is === 'table' ? (await this.attempt(() => this.db.rows(`SELECT relkind FROM pg_class WHERE oid = to_regclass('${x.body.replace(/'/g, "''")}')`)))?.rows[0]?.[0] : undefined
      let t: Rows | undefined
      if (x.is !== 'table' || (kind !== 'r' && kind !== 'p')) {
        const temp = `lens_${++this.n}`
        const text = `${x.is === 'query' ? `(${x.body})` : x.body} AS ${alias}`
        const made = await this.attempt(async () => (await this.db.exec(`CREATE TEMP TABLE ${temp} AS SELECT * FROM ${text}`), true))
        if (made) [body, alias] = [temp, x.name]
        else [body, id] = [x.is === 'query' ? `LATERAL (${x.body})` : `LATERAL ${x.body}`, `${x.name}`]
      }
      const lateral = body.startsWith('LATERAL')
      if (!lateral) {
        const r = await this.table(`SELECT ${id}::text, ${x.name}.* FROM ${body} AS ${alias} ORDER BY ${id}`)
        t = { cols: r.cols.slice(1), rows: r.rows.map((y) => y.slice(1)) }
        find.push(new Map(r.rows.map((y, i) => [y[0]!, i])))
      }
      const text = `${body} AS ${alias}${x.on ? ` ${x.on}` : ''}`
      const how = { first: '', comma: ', ', cross: ' CROSS JOIN ', inner: ' JOIN ', left: ' LEFT JOIN ', right: ' RIGHT JOIN ', full: ' FULL JOIN ' }[x.join]
      // A comma binds weaker than JOIN; rebuilt in the reader's order it means the same.
      from += `${x.natural ? how.replace(/ (?=(?:LEFT |RIGHT |FULL )?JOIN)/, ' NATURAL ') : how}${text}`
      ids.push(`${id}::text`)
      texts.push(text)
      if (lateral) {
        const r = await this.table(`SELECT DISTINCT ${id}::text, ${x.name}.* FROM ${from}`)
        const real = r.rows.filter((y) => y[0] !== null)
        t = { cols: r.cols.slice(1), rows: real.map((y) => y.slice(1)) }
        find.push(new Map(real.map((y, i) => [y[0]!, i])))
      }
      this.from.push({ ...t!, name: x.name, body: x.body, is: x.is, at: x.at })
      const r = await this.table(`SELECT ${ids.join(', ')} FROM ${from}`)
      joined = r.rows.map((y) => y.map((v, i) => (v === null ? -1 : find[i].get(v)!)))
      // Without ORDER BY no order is promised; the picture keeps the order of the tables, missing partners last.
      joined.sort((a, b) => a.reduce((d, v, i) => d || (v < 0 ? 1e9 : v) - (b[i] < 0 ? 1e9 : b[i]), 0))
      const left = this.from.slice(0, -1).flatMap((y) => y.cols)
      const merged = x.natural ? t!.cols.filter((c) => left.includes(c)) : /^using\s*\((.*)\)/is.exec(x.on ?? '')?.[1].split(',').map((c) => c.trim())
      this.stages.push({ op: 'join', at: x.at, source: k, kind: x.join, on: x.on, merged: merged?.length ? merged : undefined, rows: joined })
    }
    const FROM = from ? ` FROM ${from}` : ''
    const at = new Map(joined.map((r, i) => [key(r.map(String)), i]))
    /** The place of a row among the joined ones, from its addresses. */
    const place = (r: Cell[]) => at.get(key(r.map((v, i) => String(v === null ? -1 : find[i].get(v)))))!
    const n = ids.length
    const ID = n ? `, ${ids.join(', ')}` : ''
    const order = ids.map((x) => x.replace(/::text$/, '')).join(', ')

    const subs = async (text: string, where: 'where' | 'having' | 'select', p: At) => {
      for (const sub of subqueries(text)) {
        const alone = await this.attempt(() => this.table(sub.text))
        if (alone) {
          this.stages.push({ op: 'sub', at: p, in: where, text: sub.text, cols: alone.cols, rows: alone.rows })
          continue
        }
        if (where !== 'where' && (s.group || grouped)) continue
        const r = await this.attempt(() => this.table(`SELECT ${ids.join(', ')}, lens_s.* ${FROM} LEFT JOIN LATERAL (SELECT true AS lens_hit, lens_q.* FROM (${sub.text}) lens_q) lens_s ON true${where === 'select' ? WHERE : ''}`))
        if (!r) continue
        const per: Cell[][][] = joined.map(() => [])
        for (const y of r.rows) if (y[n] !== null) per[place(y.slice(0, n))].push(y.slice(n + 1))
        this.stages.push({ op: 'sub', at: p, in: where, text: sub.text, cols: r.cols.slice(n + 1), per })
      }
    }

    /* WHERE */
    let WHERE = ''
    const grouped = !!s.group || !!s.having || s.list.some((x) => calls(x.expr, AGGREGATES).some((c) => !c.over))
    let rows = joined.map((_, i) => i)
    if (s.where) {
      await subs(s.where.text, 'where', s.where.at)
      const parts = s.where.parts.length > 1 ? s.where.parts : []
      const r = await this.table(`SELECT ${[...parts, s.where.text].map((p) => `(${p})`).join(', ')}${ID}${FROM}`)
      const values: Truth[][] = joined.map(() => [])
      const keep: Truth[] = joined.map(() => 'f')
      for (const y of r.rows) {
        const i = place(y.slice(parts.length + 1))
        values[i] = y.slice(0, parts.length).map(truth)
        keep[i] = truth(y[parts.length])
      }
      WHERE = ` WHERE ${s.where.text}`
      rows = rows.filter((i) => keep[i] === 't')
      this.stages.push({ op: 'where', at: s.where.at, parts: s.where.parts, values, keep })
    }

    /* GROUP BY, aggregates, HAVING */
    // From here on a "unit" is a row, or a group; UID names it in SQL.
    let UID = ids
    let unit = (r: Cell[]): number => place(r)
    let TAIL = `${FROM}${WHERE}`
    if (grouped) {
      if (s.group?.sets) throw new No('grouping sets are not shown step by step')
      const keys: string[] = []
      for (const g of s.group?.items ?? []) {
        const nth = /^\d+$/.test(g) ? s.list[Number(g) - 1]?.expr : undefined
        // A name of the SELECT list, unless the tables have a column of that name.
        const named = !nth && (await this.attempt(() => this.db.rows(`SELECT ${g}${FROM} LIMIT 0`))) === undefined ? s.list.find((x) => x.alias?.toLowerCase() === g.toLowerCase())?.expr : undefined
        keys.push(nth ?? named ?? g)
      }
      const shown = keys.map((k) => `(${k})::text`)
      const r = await this.table(`SELECT ${[...ids, ...shown].join(', ') || '1'}${TAIL}`)
      const groups: { key: Cell[]; rows: number[] }[] = []
      const of = new Map<string, number>()
      for (const y of r.rows.map((y) => ({ i: n ? place(y.slice(0, n)) : 0, k: n || keys.length ? y.slice(n) : [] })).sort((a, b) => a.i - b.i)) {
        if (!of.has(key(y.k))) of.set(key(y.k), groups.push({ key: y.k, rows: [] }) - 1)
        groups[of.get(key(y.k))!].rows.push(y.i)
      }
      // No GROUP BY: all rows are one group, also when there are none.
      if (!keys.length && !groups.length) of.set('[]', groups.push({ key: [], rows: [] }) - 1)
      const GROUP = s.group ? ` GROUP BY ${keys.join(', ')}` : ''
      const texts = [...s.list.map((x) => x.expr), s.having?.text ?? '', ...(q.order?.items ?? [])]
      // In RANK() OVER (ORDER BY count(*)) the aggregate stands inside the window's brackets.
      const aggs = [...new Set(texts.flatMap((t) => calls(t, AGGREGATES).flatMap((c) => (c.over ? calls(c.text.slice(c.name.length + 1), AGGREGATES).filter((x) => !x.over) : [c]))).map((c) => c.text))]
      const values = await this.table(`SELECT ${[...shown, ...aggs].join(', ') || '1'}${TAIL}${GROUP}`)
      const k = keys.length
      const list = aggs.map((text, j) => ({ text, j, values: groups.map((): Cell => null) }))
      for (const y of values.rows) for (const a of list) a.values[of.get(key(y.slice(0, k)))!] = y[k + a.j]
      this.stages.push({ op: 'group', at: s.group?.at ?? s.listAt, keys, groups, aggs: list.map(({ text, values }) => ({ text, values })) })
      unit = (y) => of.get(key(y))!
      UID = shown
      TAIL += GROUP
      if (s.having) {
        await subs(s.having.text, 'having', s.having.at)
        const h = await this.table(`SELECT (${s.having.text})${shown.map((x) => `, ${x}`).join('')}${TAIL}`)
        const keep: Truth[] = groups.map(() => 'f')
        for (const y of h.rows) keep[unit(y.slice(1))] = truth(y[0])
        this.stages.push({ op: 'having', at: s.having.at, text: s.having.text, keep })
        TAIL += ` HAVING ${s.having.text}`
      }
    }
    const U = UID.length
    const tail = UID.map((x) => `, ${x}`).join('')
    // Beside the reader's own columns the addresses need names of their own: (k)::text would be called k, and ORDER BY k ambiguous.
    const named = UID.map((x, i) => `, ${x} AS lens_u${i}`).join('')

    /* windows */
    const name = UID.length ? `concat_ws('|', ${UID.map((x) => `coalesce(${x}, '~')`).join(', ')})` : `''`
    const label = (r: Cell[]) => r.map((v) => v ?? '~').join('|')
    const found = new Map<string, (typeof wins)[number]>()
    const wins = [...s.list.map((x) => x.expr), ...(q.order?.items ?? [])].flatMap((t) => calls(t, new Set()))
    for (const w of wins) if (!found.has(w.text)) found.set(w.text, w)
    for (const w of found.values()) {
      let spec = windowSpec(w.over!.spec ?? '')
      const base = w.over!.name ?? spec.base
      if (base) {
        const def = s.window && calls(`${s.window.text.replace(new RegExp(`(^|,)\\s*${base}\\s+as\\s*\\(`, 'i'), '$1 lens_window(')}`, new Set(['lens_window']))[0]
        if (!def) throw new No(`the window ${base} is not found`)
        const b = windowSpec(def.text.slice(def.name.length + 1, -1))
        spec = { partition: b.partition, order: spec.order.length ? spec.order : b.order, frame: spec.frame ?? b.frame }
      }
      const over = [spec.partition.length && `PARTITION BY ${spec.partition.join(', ')}`, spec.order.length && `ORDER BY ${spec.order.join(', ')}`].filter(Boolean).join(' ')
      const r = await this.table(`SELECT ${w.text}, array_to_json(array_agg(${name}) OVER (${over}${spec.frame ? ` ${spec.frame}` : ''})), row_number() OVER (${over}${spec.order.length ? ', ' : ' ORDER BY '}${UID.join(', ') || '1'})${spec.partition.map((p) => `, (${p})::text`).join('')}${tail}${TAIL}${cut}`)
      const p = spec.partition.length
      const values: Cell[] = []
      const frames: number[][] = []
      const parts: { key: Cell[]; rows: number[]; no: number[] }[] = []
      const all = r.rows.map((y) => ({ y, i: unit(y.slice(3 + p)) })).sort((a, b) => a.i - b.i)
      const byName = new Map(all.map(({ y, i }) => [label(y.slice(3 + p)), i]))
      for (const { y, i } of all) {
        values[i] = y[0]
        frames[i] = (JSON.parse(y[1] ?? '[]') as string[]).map((x) => byName.get(x)!)
        const k = y.slice(3, 3 + p)
        let part = parts.find((x) => key(x.key) === key(k))
        if (!part) parts.push((part = { key: k, rows: [], no: [] }))
        part.rows.push(i)
        part.no[i] = Number(y[2])
      }
      for (const x of parts) x.rows.sort((a, b) => x.no[a] - x.no[b])
      this.stages.push({ op: 'window', at: s.listAt, text: w.text, fn: w.name, ...spec, frame: spec.frame, parts: parts.map(({ key: k, rows: y }) => ({ key: k, rows: y })), frames, values: Array.from(values, (v) => v ?? null) })
    }

    /* SELECT, DISTINCT, ORDER BY, LIMIT */
    for (const x of s.list) await subs(x.expr, 'select', s.listAt)
    const LIST = s.list.map((x) => x.text).join(', ')
    if (!LIST) throw new No('the SELECT list is empty')
    const out = await this.table(`SELECT ${LIST}${named}${TAIL}${cut}`)
    const w = out.cols.length - U
    const lines = out.rows.map((y) => ({ cells: y.slice(0, w), of: U ? unit(y.slice(w)) : 0 })).sort((a, b) => a.of - b.of)
    const done: Rows = { cols: out.cols.slice(0, w), rows: lines.map((l) => l.cells) }
    this.stages.push({ op: 'select', at: s.listAt, ...done, of: lines.map((l) => l.of) })
    let now = lines.map((_, i) => i)
    const byUnit = new Map(lines.map((l, i) => [l.of, i]))
    const ORDER = q.order ? ` ORDER BY ${q.order.text}` : ''
    if (s.distinct === 'all') {
      const seen = new Set<string>()
      now = now.filter((i) => !seen.has(key(done.rows[i])) && seen.add(key(done.rows[i])))
      this.stages.push({ op: 'distinct', at: s.listAt, keep: now })
      return this.last(q, done, now).then((r) => (r === done ? { cols: done.cols, rows: now.map((i) => done.rows[i]) } : r))
    }
    if (s.distinct) {
      const on = s.distinct.on
      const r = await this.table(`SELECT DISTINCT ON (${on}) ${LIST}${named}${TAIL}${cut}${ORDER}`)
      now = r.rows.map((y) => byUnit.get(unit(y.slice(w)))!)
      this.stages.push({ op: 'distinct', at: s.listAt, on, keep: [...now].sort((a, b) => a - b) })
      if (q.order) this.stages.push({ op: 'order', at: q.order.at, keys: q.order.items, rows: now })
    } else if (q.order) {
      const ties = grouped ? UID.join(', ') : order
      const r = await this.table(`SELECT ${LIST}${named}${TAIL}${cut}${ORDER}${ties ? `, ${ties}` : ''}`)
      now = U ? r.rows.map((y) => byUnit.get(unit(y.slice(w)))!) : now
      this.stages.push({ op: 'order', at: q.order.at, keys: q.order.items, rows: now })
    }
    now = await this.limit(q, now)
    return { cols: done.cols, rows: now.map((i) => done.rows[i]) }
  }
}

export async function trace(db: Db, sql: string): Promise<Trace | { no: string }> {
  const q = parseQuery(sql)
  if ('no' in q) return q
  await db.exec('BEGIN')
  try {
    const whole = await db.rows(sql.replace(/;\s*$/, ''))
    if (whole.rows.length > MOST) return { no: `the answer has more than ${MOST} rows` }
    const t = new Tracer(db)
    t.offsets.set(q, sql.indexOf(q.text))
    let result: Rows
    try {
      result = await t.query(q)
    } catch (e) {
      if (e instanceof No) return { no: e.message }
      return { no: 'this statement cannot be taken apart' }
    }
    // The safety net: the pieces must give what the statement gives. Which of several equal rows a LIMIT takes is open.
    const same = bag(result.rows) === bag(whole.rows) || (!!q.limit && result.rows.length === whole.rows.length)
    if (!same || result.cols.join() !== whole.cols.join()) return { no: 'the steps would not match the answer' }
    return { sql, from: t.from, stages: t.stages, result }
  } finally {
    await db.exec('ROLLBACK')
  }
}
