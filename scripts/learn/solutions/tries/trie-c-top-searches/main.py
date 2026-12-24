import sys

def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    root = {'next': {}, 'top': []}
    for i in range(n):
        w, c = data[1 + 2 * i], int(data[2 + 2 * i])
        key = (-c, w)                           # smaller key = better
        cur = root
        for ch in w:
            cur = cur['next'].setdefault(ch, {'next': {}, 'top': []})
            t = cur['top']                      # insert into this node's best three
            t.append(key)
            t.sort()
            del t[3:]
    q = int(data[1 + 2 * n])
    out = []
    for p in data[2 + 2 * n:2 + 2 * n + q]:
        cur = root
        for ch in p:
            cur = cur['next'].get(ch)
            if cur is None:
                break
        out.append(' '.join(w for _, w in cur['top']) if cur is not None else '-')
    print('\n'.join(out))

main()
