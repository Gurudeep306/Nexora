import sys

def main():
    words = sys.stdin.read().split()[1:]
    root = {}
    for w in words:
        cur = root
        for ch in w:
            cur = cur.setdefault(ch, {})
        cur['$'] = True
    out = []
    for w in words:
        m = len(w)
        ok = [True] + [False] * m
        for i in range(m):
            if not ok[i]:
                continue
            cur = root
            for j in range(i, m):
                cur = cur.get(w[j])
                if cur is None:
                    break
                if '$' in cur and not (i == 0 and j + 1 == m):   # never the whole word
                    ok[j + 1] = True
        if ok[m]:
            out.append(w)
    out.sort()
    print('\n'.join(out) if out else '-')

main()
