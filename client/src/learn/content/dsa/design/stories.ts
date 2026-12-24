import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Design — everyday scenes, drawn before the formal lessons. */

export const desStoryShelf: Algorithm = {
  id: 'des-story-shelf',
  title: 'A small shelf in front of a slow library',
  blurb: 'A book on the shelf takes 1 minute, one from the library takes 10. The shelf is kept in order of last use.',
  legend: { found: 'on the shelf (1 min)', new: 'fetched (10 min)', removed: 'goes back' },
  inputs: [
    { name: 'asks', label: 'Books you need, in order', type: 'string', default: 'art art bio art law map art bio', hint: 'short names, at most 12' },
    { name: 'cap', label: 'Books that fit', type: 'number', default: '3', min: 1, max: 5 },
  ],
  code: {
    pseudo: `
shelf ← empty; minutes ← 0                   // @start
for each book you need
  if it is on the shelf                      // @hit
    minutes ← minutes + 1; move it to the back
  else
    if the shelf is full
      take away the front book               // @evict
    fetch it; put it at the back             // @fetch
    minutes ← minutes + 10
report minutes                               // @done`,
    cpp: `
int serve(const vector<string>& asks, size_t cap) {
    list<string> shelf; int minutes = 0;               // @start
    for (const string& b : asks) {
        auto it = find(shelf.begin(), shelf.end(), b);
        if (it != shelf.end()) {                       // @hit
            shelf.erase(it); minutes += 1;
        } else {
            if (shelf.size() == cap) shelf.pop_front();   // @evict
            minutes += 10;
        }
        shelf.push_back(b);                            // @fetch
    }
    return minutes;                                    // @done
}`,
    java: `
int serve(String[] asks, int cap) {
    LinkedList<String> shelf = new LinkedList<>(); int minutes = 0;   // @start
    for (String b : asks) {
        if (shelf.remove(b)) {                         // @hit
            minutes += 1;
        } else {
            if (shelf.size() == cap) shelf.removeFirst();   // @evict
            minutes += 10;
        }
        shelf.addLast(b);                              // @fetch
    }
    return minutes;                                    // @done
}`,
    python: `
def serve(asks, cap):
    shelf, minutes = [], 0              # @start
    for b in asks:
        if b in shelf:                  # @hit
            shelf.remove(b)
            minutes += 1
        else:
            if len(shelf) == cap:
                shelf.pop(0)            # @evict
            minutes += 10
        shelf.append(b)                 # @fetch
    return minutes                      # @done`,
  },
  run: ({ asks, cap }) => {
    const a = String(asks).split(/[\s,]+/).filter(Boolean)
    const c = Number(cap)
    if (!a.length || a.length > 12) throw new Error('Give 1 to 12 book names.')
    if (a.some((x) => x.length > 4)) throw new Error('Keep every name to 4 letters or fewer.')
    if (!Number.isInteger(c) || c < 1 || c > 5) throw new Error('The shelf holds 1 to 5 books.')
    return trace((t) => {
      const need = t.array('need', a, { label: 'you need' })
      const S = t.array('S', [], { label: 'shelf: unused longest … used last' })
      let minutes = 0
      t.step('start', `The shelf is empty and holds ${c}. Without it, all ${a.length} requests would cost ${a.length * 10} minutes.`, { minutes })
      a.forEach((b, i) => {
        need.clear().role(i, 'active')
        S.clear()
        const at = S.values().indexOf(b)
        if (at >= 0) {
          minutes += 1
          const last = S.length - 1
          const cell = S.cells.splice(at, 1)[0]
          S.cells.push(cell)
          S.role(last, 'found')
          t.step('hit', at === last ? `The ${b} book is on the shelf: 1 minute. It was already the book used last.` : `The ${b} book is on the shelf: 1 minute. It moves to the right end, because it is now the book used last.`, { minutes })
          return
        }
        if (S.length === c) {
          S.role(0, 'removed')
          t.step('evict', `The ${b} book is not here and the shelf is full. The ${S.get(0)} book has been untouched for longest, so it goes back.`, { minutes })
          S.clear().remove(0)
        }
        minutes += 10
        S.push(b)
        S.role(S.length - 1, 'new')
        t.step('fetch', `The ${b} book comes from the library: 10 minutes. It joins the right end of the shelf.`, { minutes })
      })
      need.clear()
      S.clear()
      t.step('done', `${minutes} minutes instead of ${a.length * 10}. The shelf helps because the same books are asked for again and again.`, { minutes })
    })
  },
}

export const stories = [desStoryShelf]
