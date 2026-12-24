import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/* Linked lists — everyday scenes, drawn before the first formal lesson. */

const SONGS = ['Dawn', 'Rain', 'River', 'Lamp', 'Home']

export const llStoryPlaylist: Algorithm = {
  id: 'll-story-playlist',
  story: true,
  title: 'Play next: a new song joins without moving any other',
  blurb: 'A music queue as a linked list. Each song knows only the song after it.',
  legend: { active: 'playing now', new: 'the added song', compare: 'the song it must point to', done: 'back in one chain' },
  inputs: [{ name: 'at', label: 'Song playing now', type: 'number', default: '2', min: 1, max: 4, hint: '1 to 4' }],
  random: () => ({ at: String(rint(1, 4)) }),
  code: {
    pseudo: `
cur ← head                      // @start
repeat until cur is playing
  cur ← cur.next                // @walk
song ← new Node("Night")        // @make
song.next ← cur.next            // @first
cur.next ← song                 // @second
play the list from the head     // @done`,
    cpp: `
void playNext(Node* head, Node* playing) {
    Node* cur = head;                 // @start
    while (cur != playing)
        cur = cur->next;              // @walk
    Node* song = new Node("Night");   // @make
    song->next = cur->next;           // @first
    cur->next = song;                 // @second
}                                     // @done`,
    java: `
void playNext(Node head, Node playing) {
    Node cur = head;                  // @start
    while (cur != playing)
        cur = cur.next;               // @walk
    Node song = new Node("Night");    // @make
    song.next = cur.next;             // @first
    cur.next = song;                  // @second
}                                     // @done`,
    python: `
def play_next(head, playing):
    cur = head                        # @start
    while cur is not playing:
        cur = cur.next                # @walk
    song = Node("Night")              # @make
    song.next = cur.next              # @first
    cur.next = song                   # @second
    return head                       # @done`,
  },
  run: ({ at }) => {
    const k = Number(at)
    if (!Number.isInteger(k) || k < 1 || k > 4) throw new Error('Choose a song from 1 to 4.')
    return trace((t) => {
      const L = t.list('L', SONGS, { label: 'your queue' })
      const ids = L.ids()
      let cur = ids[0]
      L.role(cur, 'active').ptr('cur', cur)
      t.step('start', `The queue starts at ${SONGS[0]}. Each box holds a song and an arrow to the next one.`)
      for (let i = 1; i < k; i++) {
        cur = ids[i]
        L.clear().role(cur, 'active').ptr('cur', cur)
        t.step('walk', `Follow one arrow to ${SONGS[i]}. There is no way to jump: every song only knows the next.`)
      }
      const nx = L.next(cur)!
      const song = L.add('Night', k)
      L.clear().role(cur, 'active').role(song, 'new')
      t.step('make', `${SONGS[k - 1]} is playing and you tap "Play next" on Night. Night gets a box of its own, but it is not in the queue yet.`)
      L.link(song, nx).role(nx, 'compare').linkRole(song, 'new')
      t.step('first', `Night points to ${SONGS[k]}. This comes first, so that ${SONGS[k]} and everything after it stays reachable.`)
      L.clear().link(cur, song).role(cur, 'active').role(song, 'new').linkRole(cur, 'new')
      t.step('second', `${SONGS[k - 1]} now points to Night. Two arrows were written, and no other song was touched.`)
      L.clear().ptr('cur', undefined)
      for (const id of L.ids()) L.role(id, 'done')
      t.step('done', `The queue plays ${L.values().join(', ')}. With ten million songs it would still be two writes.`)
    })
  },
}

export const stories = [llStoryPlaylist]
