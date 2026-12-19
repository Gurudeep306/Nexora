// The post page and the topic page under Nexora Ink (docs/redesign/05 §3.3,
// §3.4): reply threads with one indent, the words, the deep link, the exact
// lesson match, and how the pages are wired.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/social/feed/threadData.ts'))
const read = (p) => fs.readFileSync(src(p), 'utf8')
const c = (id, parent_id = null, extra = {}) => ({ id, parent_id, created_at: id, likes: 0, tombstone: null, ...extra })

test('threads: replies to replies sit under their top-level reply, in the server\u2019s order', async () => {
  const { threads } = await load()
  const g = threads([c(1), c(2, 1), c(3), c(4, 2), c(5, 1), c(6, 99)])
  assert.deepEqual(g.map((x) => [x.root.id, x.replies.map((r) => r.id)]), [[1, [2, 4, 5]], [3, []], [6, []]])
  // A loop in bad data never hangs.
  assert.equal(threads([c(7, 8), c(8, 7)]).length >= 1, true)
})

test('words: heading, sort, deep link, the @name a reply to a reply starts with', async () => {
  const { repliesHeading, liveCount, sortFrom, replyTarget, replyPrefix } = await load()
  assert.equal(repliesHeading(0), 'Replies')
  assert.equal(repliesHeading(14), 'Replies · 14')
  assert.equal(liveCount([c(1), c(2, null, { tombstone: 'deleted' })]), 1)
  assert.equal(sortFrom('new'), 'new')
  assert.equal(sortFrom('x'), 'top')
  assert.equal(replyTarget('42'), 42)
  assert.equal(replyTarget('4a'), null)
  assert.equal(replyTarget(null), null)
  assert.equal(replyPrefix({ username: 'ravi' }, 'asha', 'me'), '@ravi ')
  assert.equal(replyPrefix({ username: 'asha' }, 'asha', 'me'), '')
  assert.equal(replyPrefix({ username: 'me' }, 'asha', 'me'), '')
  assert.equal(replyPrefix(null, null, 'me'), '')
})

test('topic facts and the lesson link only on an exact match', async () => {
  const { tagFacts, lessonFor, words } = await load()
  assert.equal(tagFacts({ posts: 1, people: 1 }), '1 post · 1 person')
  assert.equal(tagFacts({ posts: 1280, people: 34 }), '1,280 posts · 34 people')
  assert.equal(tagFacts(null), '')
  assert.equal(words('Dynamic_Programming'), 'dynamic programming')
  const hits = [
    { kind: 'skill', label: 'Graphs', to: '/x' },
    { kind: 'lesson', label: 'Graphs basics', to: '/y' },
    { kind: 'subject', label: 'Graphs', to: '/courses/graphs' },
  ]
  assert.equal(lessonFor('graphs', hits).to, '/courses/graphs')
  assert.equal(lessonFor('graph', hits), null)
  assert.equal(lessonFor('', hits), null)
})

test('wired under the switch; one API each; no native confirm; Delete has Undo', () => {
  // One look since lane P-B: each page is its Ink page.
  assert.match(read('pages/social/PostPage.tsx'), /export \{ default \} from '\.\/PostPageInk'/)
  assert.match(read('pages/social/HashtagPage.tsx'), /export \{ default \} from '\.\/HashtagPageInk'/)
  const thread = read('components/social/feed/ThreadInk.tsx')
  assert.match(thread, /\/api\/social\/posts\/\$\{postId\}\/comments`, \{ query: \{ sort \} \}/)
  assert.match(thread, /toast\.undo\('Reply deleted'/)
  assert.match(thread, /commit: \(\) =>\s+api\.delete\(`\/api\/social\/comments\/\$\{c\.id\}`\)/)
  assert.doesNotMatch(thread, /window\.confirm|from 'lucide-react'/)
  const tag = read('pages/social/HashtagPageInk.tsx')
  assert.match(tag, /\/api\/social\/tags\/\$\{encodeURIComponent\(tag\)\}\/follow/)
  assert.match(tag, /compose=/)
  // The post page draws the replies itself: no inline thread inside the post.
  assert.match(read('pages/social/PostPageInk.tsx'), /<PostCard post=\{post\} expanded bare /)
  assert.match(read('components/social/feed/PostCard.tsx'), /showComments && !bare &&/)
  // A topic's New post starts the composer with its tag.
  assert.match(read('components/social/FeedTabInk.tsx'), /initial=\{compose\}/)
  for (const f of ['pages/social/post-tag-ink.css']) {
    for (const rule of read(f).split('}').filter((r) => r.includes('{') && !r.includes('@media'))) {
      assert.match(rule.trim(), /^(\/\*[\s\S]*?\*\/\s*)?:root\[data-ui='ink'\]/, rule.slice(0, 80))
    }
  }
})
