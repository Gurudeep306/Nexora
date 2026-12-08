class Node:
    def __init__(self, v):
        self.val = v
        self.prev = None
        self.next = None
a, b, c = Node(1), Node(2), Node(3)
a.next = b
b.prev = a
b.next = c
c.prev = b
head = a
print(head.next.next.prev.val)
