import sys

def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    root = {'next': {}, 'sub': 0, 'end': False}
    for w in data[1:1 + n]:
        cur = root
        for ch in w:
            cur = cur['next'].setdefault(ch, {'next': {}, 'sub': 0, 'end': False})
            cur['sub'] += 1                     # one more word ends in this subtree
        cur['end'] = True
    q = int(data[1 + n])
    out = []
    for i in range(q):
        p, k = data[2 + n + 2 * i], int(data[3 + n + 2 * i])
        cur = root
        for ch in p:
            cur = cur['next'].get(ch)
            if cur is None:
                break
        if cur is None or cur['sub'] < k:
            out.append('-1')
            continue
        s = list(p)
        while True:
            if cur['end']:
                if k == 1:                      # this node's own word is the k-th
                    break
                k -= 1
            for ch in sorted(cur['next']):
                child = cur['next'][ch]
                if child['sub'] >= k:
                    s.append(ch)
                    cur = child
                    break
                k -= child['sub']               # skip this whole branch
        out.append(''.join(s))
    print('\n'.join(out))

main()
