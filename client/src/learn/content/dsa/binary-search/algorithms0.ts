import { rint } from '../../../algorithms/util'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Binary search, the first lesson: the obvious way through a dictionary, page after page. */

const WORDS = ['ant', 'bat', 'bee', 'cat', 'cow', 'dog', 'elk', 'emu', 'fox', 'hen', 'jay', 'owl', 'pig', 'ram', 'rat', 'yak']

export const bsPageByPage: Algorithm = {
  id: 'bs-page-by-page',
  title: 'A dictionary, page by page and then by halves',
  story: true,
  blurb: 'The same word is looked up twice. Reading in order drops one page per look. Opening in the middle drops half of them.',
  legend: { active: 'page opened', dim: 'cannot hold the word', found: 'the word', done: 'opened in the middle so far' },
  inputs: [{ name: 'word', label: `Word (${WORDS[0]} … ${WORDS[WORDS.length - 1]})`, type: 'string', default: 'rat' }],
  random: () => ({ word: WORDS[rint(4, WORDS.length - 1)] }),
  code: {
    pseudo: `
for each page from the first               // page by page
  if it holds the word: stop               // @turn
lo ← first page; hi ← last page            // @again
while lo ≤ hi
  open the middle page                     // @open
  if it holds the word: found              // @found
  if the word comes later: lo ← mid + 1    // @later
  else: hi ← mid − 1                       // @earlier
the word is not in the book                // @absent`,
    cpp: `
for (int i = 0; i < n; i++)
    if (page[i] == word) break;                 // @turn
int lo = 0, hi = n - 1;                         // @again
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;               // @open
    if (page[mid] == word) return mid;          // @found
    if (page[mid] < word) lo = mid + 1;         // @later
    else hi = mid - 1;                          // @earlier
}
return -1;                                      // @absent`,
    java: `
for (int i = 0; i < n; i++)
    if (page[i].equals(word)) break;            // @turn
int lo = 0, hi = n - 1;                         // @again
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;               // @open
    int c = page[mid].compareTo(word);
    if (c == 0) return mid;                     // @found
    if (c < 0) lo = mid + 1;                    // @later
    else hi = mid - 1;                          // @earlier
}
return -1;                                      // @absent`,
    python: `
for p in page:
    if p == word: break            # @turn
lo, hi = 0, len(page) - 1          # @again
while lo <= hi:
    mid = (lo + hi) // 2           # @open
    if page[mid] == word:
        return mid                 # @found
    if page[mid] < word:
        lo = mid + 1               # @later
    else:
        hi = mid - 1               # @earlier
return -1                          # @absent`,
    js: `
for (const p of page)
  if (p === word) break;                        // @turn
let lo = 0, hi = page.length - 1;               // @again
while (lo <= hi) {
  const mid = lo + ((hi - lo) >> 1);            // @open
  if (page[mid] === word) return mid;           // @found
  if (page[mid] < word) lo = mid + 1;           // @later
  else hi = mid - 1;                            // @earlier
}
return -1;                                      // @absent`,
    c: `
for (int i = 0; i < n; i++)
    if (strcmp(page[i], word) == 0) break;      // @turn
int lo = 0, hi = n - 1;                         // @again
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;               // @open
    int c = strcmp(page[mid], word);
    if (c == 0) return mid;                     // @found
    if (c < 0) lo = mid + 1;                    // @later
    else hi = mid - 1;                          // @earlier
}
return -1;                                      // @absent`,
  },
  run: ({ word }) =>
    trace((t) => {
      const w = String(word).trim().toLowerCase()
      if (!/^[a-z]{1,8}$/.test(w)) throw new Error('Give one word of 1 to 8 letters.')
      const n = WORDS.length
      const A = t.array('pages', WORDS, { label: 'one word per page, in order' })
      const slow = t.meter('slow', 'pages read in order')
      slow.role = 'dim'
      const fast = t.meter('fast', 'pages opened in the middle')
      fast.role = 'done'
      for (let i = 0; i < n; i++) {
        slow.add()
        const hit = WORDS[i] === w
        A.role(i, hit ? 'found' : 'active')
        t.step('turn', hit ? `Page ${i} has "${w}", after ${slow.value} pages.` : `Page ${i} has "${WORDS[i]}". Not "${w}". Turn one page.`, { page: i })
        if (hit) break
        A.role(i, 'dim')
      }
      A.clear()
      let lo = 0
      let hi = n - 1
      A.ptr('lo', lo).ptr('hi', hi)
      t.step('again', 'Close the book and start again. This time use what a dictionary offers: the words are in order.', { lo, hi })
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2)
        fast.add()
        A.ptr('mid', mid).role(mid, 'active')
        t.step('open', `Open the middle of pages ${lo} to ${hi}: page ${mid}, "${WORDS[mid]}".`, { lo, hi, mid })
        if (WORDS[mid] === w) {
          A.role(mid, 'found')
          t.step('found', `Found with ${fast.value} page${fast.value > 1 ? 's' : ''} opened. Page by page took ${slow.value}.`, { lo, hi, mid })
          return
        }
        if (WORDS[mid] < w) {
          for (let c = lo; c <= mid; c++) A.role(c, 'dim')
          const gone = mid - lo + 1
          lo = mid + 1
          A.ptr('mid', null).ptr('lo', Math.min(lo, n - 1))
          t.step('later', `"${w}" comes after "${WORDS[mid]}", so ${gone} page${gone > 1 ? 's go' : ' goes'} at once: this one and all before it.`, { lo, hi })
        } else {
          for (let c = mid; c <= hi; c++) A.role(c, 'dim')
          const gone = hi - mid + 1
          hi = mid - 1
          A.ptr('mid', null).ptr('hi', Math.max(hi, 0))
          t.step('earlier', `"${w}" comes before "${WORDS[mid]}", so ${gone} page${gone > 1 ? 's go' : ' goes'} at once: this one and all after it.`, { lo, hi })
        }
      }
      t.step('absent', `No page is left, so "${w}" is not in the book. ${fast.value} looks were enough to be sure.`, { lo, hi })
    }),
}
