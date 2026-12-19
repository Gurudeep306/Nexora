// One difficulty rule for the whole site (04 §2.1, D27): the counts on Problems and the
// profile use the same bands as the list's difficulty meter.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { bandOf } = require('../src/difficulty')

test('easy below 1200, medium 1200–1899, hard from 1900; no rating is unrated', () => {
  assert.deepEqual([null, 0, 800, 1199, 1200, 1600, 1899, 1900, 3500].map(bandOf), ['unrated', 'unrated', 'easy', 'easy', 'medium', 'medium', 'medium', 'hard', 'hard'])
})

test('the client meter draws the same bands', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'client', 'src', 'pages', 'problems', 'problemsLogic.ts'), 'utf8')
  assert.match(src, /return r < 1200 \? 1 : r < 1900 \? 2 : 3/)
})
