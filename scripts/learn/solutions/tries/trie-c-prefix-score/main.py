import sys

def main():
    words = sys.stdin.read().split()[1:]
    root = [{}, 0]                              # [children, pass count]
    for w in words:
        cur = root
        for ch in w:
            nxt = cur[0].get(ch)
            if nxt is None:
                nxt = cur[0][ch] = [{}, 0]
            cur = nxt
            cur[1] += 1
    out = []
    for w in words:                             # the path's counts are its prefixes' scores
        cur, total = root, 0
        for ch in w:
            cur = cur[0][ch]
            total += cur[1]
        out.append(total)
    print('\n'.join(map(str, out)))

main()
