import sys

def main():
    words = sys.stdin.read().split()[1:]
    root = {}
    for w in words:
        cur = root
        for ch in w:
            cur = cur.setdefault(ch, {})
        cur['$'] = True
    best = ''
    stack = [(root, '')]                        # iterative pre-order, children a to z
    while stack:
        node, s = stack.pop()
        if len(s) > len(best):                  # strictly deeper only: ties keep the smaller word
            best = s
        for ch in sorted((k for k in node if k != '$'), reverse=True):
            if '$' in node[ch]:                 # every step must itself be a word
                stack.append((node[ch], s + ch))
    print(best)

main()
