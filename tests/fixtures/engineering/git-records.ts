// Records of the Git model (P22) for the cross-browser determinism test
// (scripts/engineering/determinism.mjs): commits, a branch, a merge that
// conflicts and is resolved, and a rebase. SHA-1 is plain TypeScript, so
// every browser must give the same ids and the same canonical event log as Node.
import type { RunRecord } from '../../../client/src/engineering/contracts.ts'

export const GIT_RECORDS: RunRecord[] = [
  {
    engine: 'git',
    engineVersion: '1.0.0',
    seed: 1,
    knobs: {},
    inputs: { files: { 'notes.txt': 'one\ntwo\nthree\n', 'héllo.md': '# नमस्ते\n' } },
    actions: [
      { type: 'add', paths: ['.'] },
      { type: 'commit', message: 'First notes' },
      { type: 'checkout', target: 'idea', create: true },
      { type: 'write', path: 'notes.txt', content: 'one\nTWO\nthree\n' },
      { type: 'add', paths: ['notes.txt'] },
      { type: 'commit', message: 'Shout two' },
      { type: 'checkout', target: 'main' },
      { type: 'write', path: 'notes.txt', content: 'one\n2\nthree\n' },
      { type: 'add', paths: ['notes.txt'] },
      { type: 'commit', message: 'Number two' },
      { type: 'merge', branch: 'idea' },
      { type: 'write', path: 'notes.txt', content: 'one\nTWO (2)\nthree\n' },
      { type: 'add', paths: ['notes.txt'] },
      { type: 'commit', message: "Merge branch 'idea'" },
      { type: 'checkout', target: 'side', create: true },
      { type: 'write', path: 'extra.txt', content: 'side work\n' },
      { type: 'add', paths: ['extra.txt'] },
      { type: 'commit', message: 'Side work' },
      { type: 'checkout', target: 'main' },
      { type: 'write', path: 'héllo.md', content: '# नमस्ते\nhello\n' },
      { type: 'add', paths: ['.'] },
      { type: 'commit', message: 'Say hello' },
      { type: 'checkout', target: 'side' },
      { type: 'rebase', onto: 'main' },
      { type: 'merge', branch: 'nope' },
    ],
  },
]
