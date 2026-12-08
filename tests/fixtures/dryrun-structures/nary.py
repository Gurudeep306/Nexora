class Node:
    def __init__(self, v):
        self.val = v
        self.children = []
root = Node(1)
root.children = [Node(2), Node(3), Node(4)]
root.children[0].children.append(Node(5))
def count(n):
    total = 1
    for ch in n.children:
        total += count(ch)
    return total
print(count(root))
