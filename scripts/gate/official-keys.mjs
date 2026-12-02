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
        NAT as a range) and marks. Exit 1 on any difference. tests/gate-render.test.js
        runs the same check.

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
export const idOf = (paper, row) => (row.section === 'GA' ? `${paper}-ga-${row.no}` : `${paper}-${sectionOf(paper)}-${row.no - 10}`)

const range = (s) => {
  const m = String(s).match(/(-?[\d.]+)\s*to\s*(-?[\d.]+)/i)
  return m ? [Number(m[1]), Number(m[2])] : [Number(s), Number(s)]
}
const letters = (s) => String(s).toUpperCase().split(/[;,\s]+/).filter(Boolean).sort().join(';')

/** Whether the bank's question agrees with an official key row. */
export function agrees(q, row) {
  if (!q || q.type !== row.type) return false
  if (/^MTA$/i.test(row.key)) return /^\s*MTA\s*$/i.test(String(q.answer))
  if (row.type === 'NAT') {
    const [a1, a2] = range(q.answer)
    const [b1, b2] = range(row.key)
    return Math.abs(a1 - b1) < 1e-9 && Math.abs(a2 - b2) < 1e-9
  }
  if (row.type === 'MSQ') return letters(q.answer) === letters(row.key)
  return String(q.answer).trim().toUpperCase() === row.key.toUpperCase()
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
      if (!agrees(q, row)) out.push(`${id}: bank ${q ? `${q.type} ${JSON.stringify(q.answer)}` : 'missing'}, official ${row.type} ${row.key}`)
      else if (q.marks !== row.marks) out.push(`${id}: bank ${q.marks} marks, official ${row.marks}`)
    }
  }
  return out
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
  } else console.log('usage: official-keys.mjs import <pdf> <paperId> --source <url> | check')
}
