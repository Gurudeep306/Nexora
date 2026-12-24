import type { TTree } from '../../../engine/tracer'
import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'

/* Binary trees — everyday scenes: a folder tree, before the formal lessons. */

const TOP = 'Disk'
const FOLDERS: [string, string[]][] = [
  ['Music', ['song', 'live']],
  ['Notes', ['maths', 'os']],
  ['Photos', ['home', 'beach']],
]

export const btStoryFolders: Algorithm = {
  id: 'bt-story-folders',
  story: true,
  title: 'Find one file: a long list against folders',
  blurb: 'Six files, twice: once as a flat list, once grouped in folders.',
  legend: { active: 'looking here now', dim: 'ruled out' },
  inputs: [{ name: 'file', label: 'File to find', type: 'string', default: 'beach', hint: 'song, live, maths, os, home or beach' }],
  code: {
    pseudo: `
for each name in the list             // @list
  if it is the file: stop             // @listhit
place ← root                          // @root
while place is a folder
  place ← the child that leads to the file   // @open
that is the file                      // @found`,
    cpp: `
int findInList(const vector<string>& names, const string& file) {
    for (int i = 0; i < (int)names.size(); i++)      // @list
        if (names[i] == file) return i;              // @listhit
    return -1;
}
Node* findInTree(Node* place, const vector<string>& path) {   // @root
    for (const string& step : path)
        place = place->child[step];                  // @open
    return place;                                    // @found
}`,
    java: `
int findInList(List<String> names, String file) {
    for (int i = 0; i < names.size(); i++)           // @list
        if (names.get(i).equals(file)) return i;     // @listhit
    return -1;
}
Node findInTree(Node place, List<String> path) {     // @root
    for (String step : path)
        place = place.child.get(step);               // @open
    return place;                                    // @found
}`,
    python: `
def find_in_list(names, file):
    for i, name in enumerate(names):      # @list
        if name == file:
            return i                      # @listhit
    return -1

def find_in_tree(place, path):            # @root
    for step in path:
        place = place.child[step]         # @open
    return place                          # @found`,
  },
  run: ({ file }) => {
    const want = String(file).trim().toLowerCase()
    const names = FOLDERS.flatMap(([, f]) => f)
    const at = names.indexOf(want)
    if (at < 0) throw new Error(`Choose one of: ${names.join(', ')}.`)
    return trace((t) => {
      const A = t.array('A', names, { label: 'one long list' })
      const T = t.tree('T', { label: 'the same files in folders' })
      const root = T.node(TOP)
      T.setRoot(root)
      const dirs = FOLDERS.map(([d, fs]) => {
        const id = T.node(d)
        T.addChild(root, id)
        const kids = fs.map((f) => {
          const k = T.node(f)
          T.addChild(id, k)
          return k
        })
        return { id, d, kids, fs }
      })
      let looks = 0
      for (let i = 0; i <= at; i++) {
        looks++
        A.clear()
        for (let j = 0; j < i; j++) A.role(j, 'dim')
        A.role(i, 'active')
        t.step(i === at ? 'listhit' : 'list', i === at ? `"${want}" is found after ${looks} ${looks === 1 ? 'look' : 'looks'}. With 50,000 files it could be 50,000 looks.` : `The list: is "${names[i]}" the file? No. The list gives no hint, so read on.`, { looks })
      }
      let steps = 0
      A.clear()
      T.role(root, 'active')
      t.step('root', 'Now the folders. Start at the top, called the root.', { looks, choices: steps })
      const dir = dirs.find((d) => d.fs.includes(want))!
      steps++
      T.clear().role(dir.id, 'active').edgeRole(root, dir.id, 'active')
      const out = dirs.filter((d) => d !== dir)
      for (const o of out) {
        T.role(o.id, 'dim')
        for (const k of o.kids) T.role(k, 'dim')
      }
      t.step('open', `Open ${dir.d}. ${out.map((o) => o.d).join(' and ')} and everything inside them are ruled out without a look.`, { looks, choices: steps })
      steps++
      const hit = dir.kids[dir.fs.indexOf(want)]
      T.role(dir.id, null).role(hit, 'active').edgeRole(root, dir.id, null).edgeRole(dir.id, hit, 'active')
      t.step('found', `Inside ${dir.d} is "${want}". Two choices. In a big disk each choice rules out far more, so the way down stays short.`, { looks, choices: steps })
    })
  },
}

const SIZES: Record<string, number> = { song: 4, live: 9, home: 5, beach: 7 }

export const btStorySize: Algorithm = {
  id: 'bt-story-size',
  story: true,
  title: 'How big is the disk? Every folder asks its own children',
  blurb: 'Files know their size in MB. A folder only knows how to ask and add.',
  legend: { active: 'asking or adding now', done: 'has answered', write: 'a file: answers at once' },
  inputs: [],
  code: {
    pseudo: `
function size(place)
  if place is a file: return its MB       // @file
  total ← 0                               // @ask
  for each child
    total ← total + size(child)
  return total                            // @answer`,
    cpp: `
int size(Node* place) {
    if (place->isFile) return place->mb;      // @file
    int total = 0;                            // @ask
    for (Node* child : place->children)
        total += size(child);
    return total;                             // @answer
}`,
    java: `
int size(Node place) {
    if (place.isFile) return place.mb;        // @file
    int total = 0;                            // @ask
    for (Node child : place.children)
        total += size(child);
    return total;                             // @answer
}`,
    python: `
def size(place):
    if place.is_file:
        return place.mb                   # @file
    total = 0                             # @ask
    for child in place.children:
        total += size(child)
    return total                          # @answer`,
  },
  run: () =>
    trace((t) => {
      const T = t.tree('T', { label: 'folders and files' })
      const S = t.stack('S', 'folders still waiting')
      const root = T.node(TOP)
      T.setRoot(root)
      for (const [d, fs] of FOLDERS.filter(([d]) => d !== 'Notes')) {
        const id = T.node(d)
        T.addChild(root, id)
        for (const f of fs) T.addChild(id, T.node(f))
      }
      const settle = (T: TTree) => T.keep('done')
      const go = (id: string): number => {
        const name = String(T.v(id))
        const kids = T.children(id)
        settle(T)
        S.clear()
        if (!kids.length) {
          T.role(id, 'write').note(id, `${SIZES[name]}`)
          t.step('file', `"${name}" is a file. It answers at once: ${SIZES[name]} MB.`)
          T.role(id, 'done')
          return SIZES[name]
        }
        T.role(id, 'active')
        S.push(name)
        t.step('ask', `${name} cannot know its size yet. It asks ${kids.map((k) => T.v(k)).join(kids.length > 2 ? ', ' : ' and ')}, and waits.`)
        const got = kids.map(go)
        const total = got.reduce((a, b) => a + b, 0)
        settle(T)
        T.role(id, 'active').note(id, `${total}`)
        S.role(S.length - 1, 'active')
        t.step('answer', `All answers are in. ${name} adds ${got.join(' + ')} = ${total} MB${id === root ? '. That is the whole disk, and no folder ever looked further than its own children.' : ' and tells the folder above.'}`)
        S.clear()
        S.pop()
        T.role(id, 'done')
        return total
      }
      go(root)
    }),
}

export const stories = [btStoryFolders, btStorySize]
