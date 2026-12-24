import sys

def main():
    data = sys.stdin.read().split()
    root = {}

    def match(node, p, i):
        if i == len(p):
            return '$' in node
        if p[i] != '.':
            child = node.get(p[i])
            return child is not None and match(child, p, i + 1)
        return any(k != '$' and match(c, p, i + 1) for k, c in node.items())   # a dot: every child

    out = []
    for i in range(1, 1 + 2 * int(data[0]), 2):
        op, w = data[i], data[i + 1]
        if op == 'add':
            cur = root
            for ch in w:
                cur = cur.setdefault(ch, {})
            cur['$'] = True
        else:
            out.append('YES' if match(root, w, 0) else 'NO')
    print('\n'.join(out))

main()
