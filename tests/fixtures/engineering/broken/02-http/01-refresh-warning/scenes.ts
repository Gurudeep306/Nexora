// BROKEN ON PURPOSE (phase P10): a copy of the fixture lesson with one fault
// for each check of the lesson runner (scripts/engineering/e2e/lesson-run.mjs
// --expect-broken). Never fix it. The faults:
// - the "refresh" scene throws in a browser (the page must still work around it);
// - en.md has a link with no name (axe);
// - lesson.json's check question c1 has an answer that is not one of its
//   options, so the lesson cannot be finished as written;
// - the stored key events of "order" differ from what the engines record.
//
// Scenes of the fixture lesson (tests/engineering-check.test.js, the P08 player).
// Each scene plays a story on the lesson's app (code/server.js on shop.example):
// `actions` are the Browser model's steps; `at` is the step a prediction asks
// about (the stage waits before it until the learner has answered).
const cart = { type: 'navigate', url: 'https://shop.example/cart' } as const
const pay = { type: 'submit', selector: '#pay' } as const

export const order = { views: ['browser', 'wire'], parts: ['postArrow', 'handler', 'reply'], actions: [cart, pay] }
export const refresh = {
  views: ['browser', 'wire'],
  parts: [],
  get actions() {
    if (typeof window !== 'undefined') throw new Error('broken on purpose: this scene fails in a browser')
    return [cart, pay, { type: 'reload' } as const]
  },
  at: 3,
}
