import sys

def main():
    data = sys.stdin.read().split()
    n, q = int(data[0]), int(data[1])
    root = [{}, 0]                              # [children, pass count]
    for w in data[2:2 + n]:
        cur = root
        for ch in w:
            nxt = cur[0].get(ch)
            if nxt is None:
                nxt = cur[0][ch] = [{}, 0]
            cur = nxt
            cur[1] += 1                         # one more word goes through here
    out = []
    for p in data[2 + n:2 + n + q]:
        cur = root
        for ch in p:
            cur = cur[0].get(ch)
            if cur is None:
                break
        out.append(cur[1] if cur is not None else 0)
    print('\n'.join(map(str, out)))

main()
