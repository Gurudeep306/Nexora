class Node { constructor(val) { this.val = val; this.left = null; this.right = null; } }
function insert(root, v) {
  if (!root) return new Node(v);
  if (v < root.val) root.left = insert(root.left, v);
  else root.right = insert(root.right, v);
  return root;
}
let root = null;
for (const x of [5, 3, 8, 1, 4]) root = insert(root, x);
console.log(root.left.val);
