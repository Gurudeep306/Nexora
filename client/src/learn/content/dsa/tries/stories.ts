import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Tries — looking for a contact on a phone, before the formal lesson. */

const NAMES = ['ravi', 'rani', 'raj', 'ria', 'sam', 'sara']

export const trieStoryContacts: Algorithm = {
  id: 'trie-story-contacts',
  title: 'Typing a name: check every contact, or follow the letters?',
  blurb: 'Six contacts. After each typed letter, the first way checks all names again; the tree takes one step.',
  legend: { found: 'still fits', dim: 'ruled out', active: 'where the typed letters lead' },
  inputs: [{ name: 'typed', label: 'You type', type: 'string', default: 'rav', maxLen: 5, hint: 'the contacts are ravi, rani, raj, ria, sam, sara' }],
  code: {
    pseudo: `
place ← root                                  // @start
for each typed letter
  check every name against all typed letters  // @scan
  place ← the child of place for this letter  // @step
  if there is none: nobody fits               // @none
show the names below place                    // @done`,
    cpp: `
Node* follow(Node* place, const string& typed) {     // @start
    // the slow way instead: compare every name again  // @scan
    for (char ch : typed) {
        place = place->next[ch - 'a'];               // @step
        if (!place) return nullptr;                  // @none
    }
    return place;                                    // @done
}`,
    java: `
Node follow(Node place, String typed) {              // @start
    // the slow way instead: compare every name again  // @scan
    for (char ch : typed.toCharArray()) {
        place = place.next[ch - 'a'];                // @step
        if (place == null) return null;              // @none
    }
    return place;                                    // @done
}`,
    python: `
def follow(place, typed):                 # @start
    # the slow way instead: compare every name again  # @scan
    for ch in typed:
        place = place.next.get(ch)        # @step
        if place is None:
            return None                   # @none
    return place                          # @done`,
  },
  run: ({ typed }) => {
    const w = String(typed).trim().toLowerCase()
    if (!/^[a-z]{1,5}$/.test(w)) throw new Error('Type 1 to 5 letters.')
    return trace((t) => {
      const A = t.array('A', NAMES, { label: 'all contacts' })
      const T = t.tree('T', { label: 'the same names, sharing their beginnings' })
      const root = T.node('·')
      T.setRoot(root)
      const next = new Map<string, Map<string, string>>([[root, new Map()]])
      for (const n of NAMES) {
        let at = root
        for (const ch of n) {
          let to = next.get(at)!.get(ch)
          if (!to) {
            to = T.node(ch)
            T.addChild(at, to)
            next.get(at)!.set(ch, to)
            next.set(to, new Map())
          }
          at = to
        }
        T.note(at, '★')
      }
      const below = (id: string): string[] => [id, ...T.children(id).flatMap(below)]
      let checks = 0
      let steps = 0
      t.step('start', 'Above: the plain list. Below: a tree in which names that begin alike share their first letters. ★ marks the end of a name.', { checks, steps })
      let place = root
      for (let i = 1; i <= w.length; i++) {
        const p = w.slice(0, i)
        A.clear()
        checks += NAMES.length
        const fit = NAMES.filter((n) => n.startsWith(p))
        NAMES.forEach((n, k) => A.role(k, fit.includes(n) ? 'found' : 'dim'))
        t.step('scan', `You type "${p[i - 1]}". The list checks all ${NAMES.length} names for "${p}": ${fit.length ? `${fit.join(', ')} ${fit.length === 1 ? 'fits' : 'fit'}` : 'nobody fits'}. That is ${checks} checks so far.`, { checks, steps })
        const to = next.get(place)!.get(p[i - 1])
        if (!to) {
          t.step('none', `The tree has no "${p[i - 1]}" here, so nobody begins with "${p}". It knows at once, and we can stop.`, { checks, steps })
          return
        }
        steps++
        T.clear()
        const alive = new Set(below(to))
        for (const id of below(root)) if (!alive.has(id)) T.role(id, 'dim')
        for (let q: string | null = place; q; q = T.parent(q)) T.role(q, null)
        T.role(to, 'active').edgeRole(place, to, 'active')
        place = to
        t.step('step', `The tree takes one step to "${p[i - 1]}". Everything outside this branch is out of play.`, { checks, steps })
      }
      t.step('done', `${checks} checks against ${steps} steps. With 2,000 contacts it would be ${2000 * w.length} checks, and still ${steps} steps.`, { checks, steps })
    })
  },
}

export const stories = [trieStoryContacts]
