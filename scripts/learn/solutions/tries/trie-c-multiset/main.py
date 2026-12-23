import sys

def main():
    data = sys.stdin.read().split()
    root = {'next': {}, 'cnt': 0, 'pass': 0}

    def walk(s):
        cur = root
        for ch in s:
            cur = cur['next'].get(ch)
            if cur is None:
                return None
        return cur

    def change(s, d):                           # add d along the path (nodes exist)
        cur = root
        for ch in s:
            cur = cur['next'][ch]
            cur['pass'] += d
        cur['cnt'] += d

    out = []
    for i in range(1, 1 + 2 * int(data[0]), 2):
        op, w = data[i], data[i + 1]
        if op == 'add':
            cur = root
            for ch in w:
                cur = cur['next'].setdefault(ch, {'next': {}, 'cnt': 0, 'pass': 0})
            change(w, 1)
        elif op == 'del':
            node = walk(w)
            if node is not None and node['cnt'] > 0:
                change(w, -1)
        else:
            node = walk(w)
            out.append(0 if node is None else node['cnt' if op == 'has' else 'pass'])
    print('\n'.join(map(str, out)))

main()
