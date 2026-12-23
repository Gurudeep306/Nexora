#!/usr/bin/env node
/*
  Official GATE answer keys, kept as data (src/gate/official-keys/<paper>.json)
  and checked against the question bank.

    node scripts/gate/official-keys.mjs import CS1_Keys.pdf cse-2026-1 --source <url>
        reads the organising institute's key PDF (pdftotext) and writes the
        paper's key file. GA questions are 1–10; subject questions 11–65 are
        stored as <paper>-<cs|da>-(n − 10), as in the bank.
    node scripts/gate/official-keys.mjs check
        every stored key against the bank: type, answer (MSQ as a set,
        NAT as a range, alternatives joined by " or ") and marks. Exit 1 on any
        difference. tests/gate-render.test.js runs the same check.
    node scripts/gate/official-keys.mjs sync
        marks every question whose answer an official key confirms with
        answerSource "official" (the page then says "Matches the official key"),
        and takes that mark off papers older than the published keys (2011).

  Keys before 2026 were read from older layouts: their rows are { id, key },
  with the bank's own question id and no type or marks.

  Where to find keys: the GATE site of each year (e.g.
  https://gate2026.iitg.ac.in/QPs-answer-keys.html). Correct a difference
  through src/gate/fixes/<paper>.json, citing the key.
*/
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const DIR = path.join(ROOT, 'src', 'gate', 'official-keys')

/** Rows of a key PDF's text: { no, type, section, key, marks }. */
export function parseKeyText(text) {
  const rows = []
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(\d+)\s+\d+\s+(MCQ|MSQ|NAT)\s+(\S+)\s+(.+?)\s+(\d)\s*$/)
    if (m) rows.push({ no: Number(m[1]), type: m[2], section: m[3], key: m[4].trim(), marks: Number(m[5]) })
  }
  return rows
}

const sectionOf = (paper) => (paper.startsWith('da-') ? 'da' : 'cs')
export const idOf = (paper, row) => row.id ?? (row.section === 'GA' ? `${paper}-ga-${row.no}` : `${paper}-${sectionOf(paper)}-${row.no - 10}`)

const range = (s) => {
  const m = String(s).match(/(-?[\d.]+)\s*(?:to|:)\s*(-?[\d.]+)/i)
  return m ? [Number(m[1]), Number(m[2])] : [Number(s), Number(s)]
}
const letters = (s) => String(s).toUpperCase().split(/[;,\s]+/).filter(Boolean).sort().join(';')

const alternatives = (s) => (Array.isArray(s) ? [s.join(';')] : String(s).split(/\s+or\s+/i))

function sameKey(type, a, b) {
  if (type === 'NAT') {
    const [a1, a2] = range(a)
    const [b1, b2] = range(b)
    return Math.abs(a1 - b1) < 1e-9 && Math.abs(a2 - b2) < 1e-9
  }
  return letters(a) === letters(b)
}

/** Whether the bank's question agrees with an official key row. */
export function agrees(q, row) {
  if (!q || (row.type && q.type !== row.type)) return false
  if (/^MTA$/i.test(row.key)) return /^\s*MTA\s*$/i.test(String(q.answer))
  const mine = alternatives(q.answer)
  const official = alternatives(row.key)
  return mine.length === official.length && official.every((k) => mine.some((m) => sameKey(q.type, m, k)))
}

/** Every difference between the stored official keys and the bank. */
export function checkAll() {
  const bank = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'gate', 'questions.json'), 'utf8'))
  const byId = new Map(bank.questions.map((q) => [q.id, q]))
  const out = []
  if (!fs.existsSync(DIR)) return out
  for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith('.json'))) {
    const { paper, rows } = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))
    for (const row of rows) {
      const id = idOf(paper, row)
      const q = byId.get(id)
      if (!agrees(q, row)) out.push(`${id}: bank ${q ? `${q.type} ${JSON.stringify(q.answer)}` : 'missing'}, official ${row.type ?? ''} ${row.key}`)
      else if (row.marks != null && q.marks !== row.marks) out.push(`${id}: bank ${q.marks} marks, official ${row.marks}`)
    }
  }
  return out
}

/** Marks the questions an official key confirms (answerSource). Returns how many changed. */
export function syncSources() {
  const file = path.join(ROOT, 'src', 'gate', 'questions.json')
  const bank = JSON.parse(fs.readFileSync(file, 'utf8'))
  const byId = new Map(bank.questions.map((q) => [q.id, q]))
  let changed = 0
  for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith('.json'))) {
    const { paper, rows } = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))
    for (const row of rows) {
      const q = byId.get(idOf(paper, row))
      if (!agrees(q, row) || q.answerSource === 'official') continue
      q.answerSource = 'official'
      changed++
    }
  }
  // GATE published no answer keys before 2011, so nothing older can match one.
  for (const q of bank.questions) {
    if (q.year >= 2011 || q.answerSource !== 'official') continue
    q.answerSource = 'solved'
    changed++
  }
  if (changed) fs.writeFileSync(file, JSON.stringify(bank, null, 2))
  return changed
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [cmd, file, paper] = process.argv.slice(2)
  if (cmd === 'import') {
    if (!file || !paper) throw new Error('usage: official-keys.mjs import <key.pdf|key.txt> <paperId> --source <url>')
    const si = process.argv.indexOf('--source')
    const source = si > 0 ? process.argv[si + 1] : ''
    const text = file.endsWith('.pdf') ? execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8' }) : fs.readFileSync(file, 'utf8')
    const rows = parseKeyText(text)
    if (rows.length < 50) throw new Error(`only ${rows.length} rows read from ${file}`)
    fs.mkdirSync(DIR, { recursive: true })
    fs.writeFileSync(path.join(DIR, `${paper}.json`), `${JSON.stringify({ paper, source, rows }, null, 1)}\n`)
    console.log(`${paper}: ${rows.length} keys written`)
  } else if (cmd === 'check') {
    const diffs = checkAll()
    for (const d of diffs) console.log(d)
    console.log(diffs.length ? `\n${diffs.length} difference(s).` : 'Every stored official key matches the bank.')
    process.exitCode = diffs.length ? 1 : 0
  } else if (cmd === 'sync') {
    console.log(`${syncSources()} question(s) updated.`)
  } else console.log('usage: official-keys.mjs import <pdf> <paperId> --source <url> | check | sync')
}
