import sys

def main():
    data = sys.stdin.read().split()
    R, C = int(data[0]), int(data[1])
    g = [list(row) for row in data[2:2 + R]]
    n = int(data[2 + R])
    root = {}
    for w in data[3 + R:3 + R + n]:
        cur = root
        for ch in w:
            cur = cur.setdefault(ch, {})
        cur['$'] = w
    found = []

    def dfs(r, c, node):
        ch = g[r][c]
        child = node.get(ch)
        if child is None:                       # no word continues this path (or the cell is used)
            return
        if '$' in child:
            found.append(child.pop('$'))        # report once
        g[r][c] = '#'
        for rr, cc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= rr < R and 0 <= cc < C:
                dfs(rr, cc, child)
        g[r][c] = ch
        if not child:                           # prune a dead branch
            del node[ch]

    for r in range(R):
        for c in range(C):
            dfs(r, c, root)
    found.sort()
    print('\n'.join(found) if found else '-')

main()
