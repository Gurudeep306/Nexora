const data = require('fs').readFileSync(0, 'utf8').split(/\s+/).filter(Boolean);
let pos = 0;
const next = () => data[pos++];

class Node {
  constructor(val) {
    this.val = val; // kept as a string: values reach 10^9 and are only printed
    this.next = null;
    this.random = null;
  }
}

// O(1) extra memory: weave copies in, set randoms, unweave.
function copyRandomList(head) {
  for (let u = head; u; u = u.next.next) {        // pass 1
    const c = new Node(u.val);
    c.next = u.next;
    u.next = c;
  }
  for (let u = head; u; u = u.next.next)          // pass 2: the copy of X is X.next
    u.next.random = u.random ? u.random.next : null;
  const dummy = new Node('0');
  let tail = dummy;
  for (let u = head; u; u = u.next) {             // pass 3: unweave
    const c = u.next;
    u.next = c.next;
    tail.next = c;
    tail = c;
  }
  return dummy.next;
}

const n = Number(next());
const orig = [];
for (let i = 0; i < n; i++) orig.push(new Node(next()));
for (let i = 0; i + 1 < n; i++) orig[i].next = orig[i + 1];
for (let i = 0; i < n; i++) {
  const r = Number(next());
  orig[i].random = r < 0 ? null : orig[r];
}

const cp = [];
for (let c = copyRandomList(orig[0]); c; c = c.next) cp.push(c);

const q = Number(next());
for (let k = 0; k < q; k++) {
  const i = Number(next());
  cp[i].val = next();
}

const out = [
  orig.map((x) => x.val).join(' '),
  cp.map((x) => x.val).join(' '),
  cp.map((x) => (x.random ? x.random.val : 'null')).join(' '),
];
process.stdout.write(out.join('\n') + '\n');
