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
    for w in words:
        cur, i = root, 0
        while i < len(w):
            cur = cur[0][w[i]]
            i += 1
            if cur[1] == 1:                     # only this word goes through here
                break
        out.append(w[:i])
    print('\n'.join(out))

main()
