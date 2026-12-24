// Computer Networks, one link: every figure file of chapters 2 and 3 plays with its own data, and with every value it offers.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { views as framing } from '../client/src/motion/network/views/framing.ts'
import { views as window_ } from '../client/src/motion/network/views/window.ts'
import { views as story } from '../client/src/motion/network/views/story.ts'

const DIR = new URL('../content/gate-notes/cn/machines/', import.meta.url)
const VIEWS = { framing, window: window_, story }
const first = (c) => (c.kind === 'choice' ? c.value ?? c.options[0][0] : c.kind === 'number' ? c.value : c.kind === 'flag' ? c.value : c.kind === 'lines' ? c.tries[0].lines.join('\n') : c.tries[0])
const others = (c) => (c.kind === 'choice' ? c.options.map((o) => o[0]) : c.kind === 'number' ? [c.min, c.max] : c.kind === 'flag' ? [true, false] : c.kind === 'lines' ? c.tries.map((t) => t.lines.join('\n')) : c.tries)
/** Words that point at the page: the picture may stand elsewhere on a phone. */
const POINTING = /\b(left|right|above|below)(-hand)? (side|column|panel|picture|figure)\b/i

function play(name, spec, input, own) {
  const [file, view] = spec.view.split('/')
  const l = VIEWS[file][view].make(spec.data, input)
  const at = `${name} ${JSON.stringify(input)}`
  assert.ok(l.frames.length >= 2 && l.frames.length <= (l.panels ? 9 : 20), `${at}: ${l.frames.length} steps`)
  l.frames.forEach(({ note }, i) => {
    assert.ok(note.title.length <= 60 && note.text?.length <= 280, `${at}: ${note.title}`)
    const all = note.title + note.text + JSON.stringify(l.panels?.[i] ?? '')
    assert.ok(!/undefined|NaN|Infinity/.test(all), `${at}: ${note.title}`)
    assert.ok(!/—/.test(all) && !POINTING.test(note.text), `${at}: ${note.text}`)
  })
  if (own) assert.ok(l.frames.length >= 2)
}

for (const file of fs.readdirSync(DIR).filter((f) => /^cn-0[23]-/.test(f))) {
  test(file, () => {
    const spec = JSON.parse(fs.readFileSync(new URL(file, DIR), 'utf8'))
    // A big scene names the files of its acts.
    const acts = spec.acts?.map((n) => JSON.parse(fs.readFileSync(new URL(`${n}.json`, DIR), 'utf8'))) ?? [spec]
    for (const act of acts) {
      assert.ok(act.title.length <= (spec.acts ? 28 : 80), act.title)
      assert.ok(!act.hint || act.hint.length <= 160, act.hint)
      const [f, v] = act.view.split('/')
      const view = VIEWS[f]?.[v]
      assert.ok(view, act.view)
      const controls = view.controls?.(act.data) ?? []
      const input = Object.fromEntries(controls.map((c) => [c.key, first(c)]))
      play(file, act, input, true)
      for (const c of controls) for (const x of others(c)) play(file, act, { ...input, [c.key]: x })
    }
  })
}
