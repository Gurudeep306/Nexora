import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rint } from '../../../algorithms/util'

/* Binary search trees — where the idea comes from: the middles of binary search. */

export const bstStoryShelf: Algorithm = {
  id: 'bst-story-shelf',
  story: true,
  title: 'The middles of binary search form a tree',
  blurb: 'The prices of a shop, sorted. Every middle that binary search could ask about becomes a node.',
  legend: { active: 'the middle of this part', window: 'the part it belongs to', done: 'already a node' },
  inputs: [{ name: 'arr', label: 'Sorted prices', type: 'array', default: '20 35 50 60 75 80 95', maxLen: 11, hint: 'different numbers, rising' }],
  random: () => {
    let v = rint(5, 15)
    return { arr: list(Array.from({ length: rint(5, 9) }, () => (v += rint(3, 12)))) }
  },
  code: {
    pseudo: `
function tree(lo, hi)
  if lo > hi: return nothing            // @empty
  mid ← (lo + hi) / 2, rounded down     // @mid
  node ← new Node(a[mid])               // @node
  node.left ← tree(lo, mid − 1)
  node.right ← tree(mid + 1, hi)
  return node                           // @done`,
    cpp: `
Node* tree(const vector<int>& a, int lo, int hi) {
    if (lo > hi) return nullptr;            // @empty
    int mid = lo + (hi - lo) / 2;           // @mid
    Node* node = new Node(a[mid]);          // @node
    node->left = tree(a, lo, mid - 1);
    node->right = tree(a, mid + 1, hi);
    return node;                            // @done
}`,
    java: `
TreeNode tree(int[] a, int lo, int hi) {
    if (lo > hi) return null;               // @empty
    int mid = lo + (hi - lo) / 2;           // @mid
    TreeNode node = new TreeNode(a[mid]);   // @node
    node.left = tree(a, lo, mid - 1);
    node.right = tree(a, mid + 1, hi);
    return node;                            // @done
}`,
    python: `
def tree(a, lo, hi):
    if lo > hi:
        return None                     # @empty
    mid = (lo + hi) // 2                # @mid
    node = Node(a[mid])                 # @node
    node.left = tree(a, lo, mid - 1)
    node.right = tree(a, mid + 1, hi)
    return node                         # @done`,
  },
  run: ({ arr }) => {
    const a = (arr as number[]).map(Number)
    if (a.length < 3 || a.length > 11) throw new Error('Give 3 to 11 prices.')
    if (a.some((v, i) => !Number.isInteger(v) || Math.abs(v) > 999 || (i > 0 && v <= a[i - 1]))) throw new Error('The prices must be whole numbers up to 999, each larger than the one before.')
    return trace((t) => {
      const A = t.array('A', a, { label: 'sorted array' })
      const T = t.tree('T', { binary: true, label: 'the middles as a tree' })
      const done = new Set<number>()
      const paint = (lo: number, hi: number, mid: number) => {
        A.clear()
        for (let i = lo; i <= hi; i++) A.role(i, 'window')
        for (const i of done) A.role(i, 'done')
        A.role(mid, 'active')
      }
      // Part by part, one level of the tree after another: the order in which the halving goes on.
      const todo: { lo: number; hi: number; parent: string | null; side: 0 | 1 }[] = [{ lo: 0, hi: a.length - 1, parent: null, side: 0 }]
      while (todo.length) {
        const { lo, hi, parent, side } = todo.shift()!
        const mid = Math.floor((lo + hi) / 2)
        T.clear()
        paint(lo, hi, mid)
        t.step('mid', parent ? `The ${side ? 'larger' : 'smaller'} prices next to ${T.v(parent)}: positions ${lo} to ${hi}. Their middle is ${a[mid]}.` : `Binary search always asks about the middle first: ${a[mid]}. Smaller prices are on its left, larger ones on its right.`, { lo, hi, mid })
        const id = T.node(a[mid])
        if (parent) T.setChild(parent, side, id).edgeRole(parent, id, 'new')
        else T.setRoot(id)
        T.role(id, 'active')
        done.add(mid)
        t.step('node', parent ? `${a[mid]} becomes the ${side ? 'right' : 'left'} child of ${T.v(parent)}. The link says: "if the price is ${side ? 'larger' : 'smaller'}, ask here next."` : `So ${a[mid]} becomes the root of the tree.`, { lo, hi, mid })
        if (lo <= mid - 1) todo.push({ lo, hi: mid - 1, parent: id, side: 0 })
        if (mid + 1 <= hi) todo.push({ lo: mid + 1, hi, parent: id, side: 1 })
      }
      A.clear()
      T.clear()
      t.step('done', `The same questions as binary search, now joined by links. A new price can be hung on with one link, and no other price moves.`)
    })
  },
}

export const stories = [bstStoryShelf]
