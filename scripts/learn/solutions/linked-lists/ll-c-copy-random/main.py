import sys


class Node:
    __slots__ = ('val', 'next', 'random')

    def __init__(self, val):
        self.val = val
        self.next = None
        self.random = None


def copy_random_list(head):
    """O(1) extra memory: weave copies in, set randoms, unweave."""
    u = head
    while u:                                   # pass 1: A -> A' -> B -> B' ...
        c = Node(u.val)
        c.next = u.next
        u.next = c
        u = c.next
    u = head
    while u:                                   # pass 2: the copy of X is X.next
        u.next.random = u.random.next if u.random else None
        u = u.next.next
    dummy = tail = Node(0)
    u = head
    while u:                                   # pass 3: unweave, restoring the original
        c = u.next
        u.next = c.next
        tail.next = c
        tail = c
        u = u.next
    return dummy.next


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    orig = [Node(int(x)) for x in data[1:1 + n]]
    for i in range(n - 1):
        orig[i].next = orig[i + 1]
    for i in range(n):
        r = int(data[1 + n + i])
        orig[i].random = orig[r] if r >= 0 else None

    cp = []
    c = copy_random_list(orig[0])
    while c:
        cp.append(c)
        c = c.next

    pos = 1 + 2 * n
    q = int(data[pos]); pos += 1
    for _ in range(q):
        i, v = int(data[pos]), int(data[pos + 1]); pos += 2
        cp[i].val = v

    out = [' '.join(str(x.val) for x in orig),
           ' '.join(str(x.val) for x in cp),
           ' '.join('null' if x.random is None else str(x.random.val) for x in cp)]
    sys.stdout.write('\n'.join(out) + '\n')


main()
