class Node { constructor(val) { this.val = val; this.next = null; } }
let head = new Node(1);
head.next = new Node(2);
head.next.next = new Node(3);
let prev = null, cur = head;
while (cur) {
  const nxt = cur.next;
  cur.next = prev;
  prev = cur;
  cur = nxt;
}
head = prev;
console.log(head.val);
