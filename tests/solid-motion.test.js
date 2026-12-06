import test from 'node:test'
import assert from 'node:assert/strict'
import { solidLesson, parseSolidLesson, solidChapter, lessonFrames, sampleSolid, connector, pointOnRoute } from '../client/src/viz/solid/core.ts'
import { SOLID_EXAMPLES, insertionLesson, cacheLesson, treeLesson } from '../client/src/viz/solid/scenes.ts'

test('solid scenes validate and serialize without changing either layout', () => {
  for (const example of SOLID_EXAMPLES) {
    const lesson = example.make()
    const restored = parseSolidLesson(JSON.stringify(lesson))
    for (const layout of ['wide', 'narrow']) assert.deepEqual(lessonFrames(restored, layout), lessonFrames(lesson, layout))
  }
})

test('insertion sort moves identities correctly for duplicates and negative inputs in both layouts', () => {
  for (const input of [[8, 3, 6, 2], [4, 4, 1, 4], [-3, -9, 0, -1], [1, 2, 3, 4]]) {
    for (const layout of ['wide', 'narrow']) {
      const frames = lessonFrames(insertionLesson(input), layout)
      const final = frames.at(-1).elements.toSorted((a, b) => a.x - b.x)
      assert.deepEqual(final.map(el => Number(el.label)), input.toSorted((a, b) => a - b))
      const fours = final.filter(el => el.label === '4').map(el => Number(el.id.slice(1)))
      assert.deepEqual(fours, fours.toSorted((a, b) => a - b))
      for (let i = 1; i < frames.length; i++) {
        for (const t of [0, 0.25, 0.5, 0.75, 1]) {
          const sample = sampleSolid(frames[i - 1], frames[i], t, { kind: 'reorder' })
          for (const [aIndex, a] of sample.elements.entries()) for (const b of sample.elements.slice(aIndex + 1)) {
            assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `overlap ${a.id}/${b.id} at frame ${i}, ${layout}`)
          }
        }
      }
    }
  }
})

test('sampling has exact endpoints, reversible seek and arrival-gated transfer state', () => {
  const lesson = cacheLesson(), frames = lessonFrames(lesson)
  const cue = lesson.cues[2], from = frames[2], to = frames[3]
  assert.equal(sampleSolid(from, to, 0, cue), from)
  assert.equal(sampleSolid(from, to, 1, cue), to)
  const before = sampleSolid(from, to, 0.5, cue)
  sampleSolid(from, to, 0.9, cue)
  assert.deepEqual(sampleSolid(from, to, 0.5, cue), before)
  assert.match(before.elements.find(el => el.id === 'cache').label, /Cache miss/)
  assert.match(sampleSolid(from, to, 0.9, cue).elements.find(el => el.id === 'cache').label, /stored/)
})

test('ports follow both compositions and path sampling follows length', () => {
  const lesson = cacheLesson()
  for (const layout of ['wide', 'narrow']) {
    const elements = lessonFrames(lesson, layout)[0].elements
    const route = connector('client', 'cache', elements)
    assert.deepEqual(pointOnRoute(route.points, 0), route.points[0])
    assert.deepEqual(pointOnRoute(route.points, 1), route.points.at(-1))
    const client = elements[0]
    assert.deepEqual(route.points[0], layout === 'wide' ? [client.x + client.w, client.y + client.h / 2] : [client.x + client.w / 2, client.y + client.h])
  }
})

test('tree insertion follows actual branches, grows the leaf and leaves the existing tree fixed', () => {
  const lesson = treeLesson()
  for (const layout of ['wide', 'narrow']) {
    const frames = lessonFrames(lesson, layout)
    const route = connector('root', 'left', frames[0].elements)
    assert.equal(route.points.length, 2, 'tree branches join circular outlines directly')
    assert.ok(route.points[0][0] < (layout === 'wide' ? 380 : 160) && route.points[0][1] > (layout === 'wide' ? 86 : 56))
    const final = frames.at(-1).elements
    for (const initial of frames[0].elements.filter(el => el.type === 'node')) {
      const end = final.find(el => el.id === initial.id)
      assert.equal(end.cx, initial.cx)
      assert.equal(end.cy, initial.cy)
    }
    const growing = sampleSolid(frames[3], frames[4], 0.75, lesson.cues[3])
    assert.ok(growing.elements.find(el => el.id === 'new').r > 0)
    assert.ok(growing.elements.find(el => el.id === 'new').r < 35)
    assert.equal(sampleSolid(frames[3], frames[4], 1, lesson.cues[3]), frames[4])
  }
})

test('chapters own independent documents and reject unsupported primitives and invalid cues', () => {
  const lesson = cacheLesson()
  const chapter = solidChapter('Systems', [lesson])
  chapter.lessons[0].spec.title = 'Edited'
  assert.notEqual(lesson.spec.title, 'Edited')
  assert.throws(() => solidLesson(lesson.spec, []), /one cue/)
  assert.throws(() => solidLesson(lesson.spec, lesson.cues.map(cue => ({ ...cue, edge: 'missing' }))), /arrow ID/)
  assert.throws(() => parseSolidLesson('{"cues":null}'))
})
