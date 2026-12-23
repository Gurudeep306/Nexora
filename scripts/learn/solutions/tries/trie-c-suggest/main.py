import sys

def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    root = {}
    for w in data[1:1 + n]:
        cur = root
        for ch in w:
            cur = cur.setdefault(ch, {})
        cur['$'] = w
    typed = data[1 + n]
    out, cur = [], root
    for ch in typed:
        cur = cur.get(ch) if cur is not None else None
        if cur is None:
            out.append('-')
            continue
        got, stack = [], [cur]                  # pre-order, children a to z
        while stack and len(got) < 3:
            node = stack.pop()
            if '$' in node:
                got.append(node['$'])
            stack.extend(node[k] for k in sorted((k for k in node if k != '$'), reverse=True))
        out.append(' '.join(got))
    print('\n'.join(out))

main()
