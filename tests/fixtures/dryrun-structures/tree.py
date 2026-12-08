class Node:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None
def insert(root, v):
    if root is None:
        return Node(v)
    if v < root.val:
        root.left = insert(root.left, v)
    else:
        root.right = insert(root.right, v)
    return root
root = None
for x in [5, 3, 8, 1, 4]:
    root = insert(root, x)
print(root.left.val)
