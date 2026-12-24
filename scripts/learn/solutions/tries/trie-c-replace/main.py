import sys

def main():
    data = sys.stdin.read().split()
    n, m = int(data[0]), int(data[1])
    root = {}
    for r in data[2:2 + n]:
        cur = root
        for ch in r:
            cur = cur.setdefault(ch, {})
        cur['$'] = True
    out = []
    for w in data[2 + n:2 + n + m]:
        cur, keep = root, w
        for i, ch in enumerate(w):
            cur = cur.get(ch)
            if cur is None:                     # no root continues: keep the word
                break
            if '$' in cur:                      # the shortest root
                keep = w[:i + 1]
                break
        out.append(keep)
    print(' '.join(out))

main()
