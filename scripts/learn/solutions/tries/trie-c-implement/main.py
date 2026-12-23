import sys

class Trie:
    def __init__(self):
        self.root = {}                          # letter -> child; '$' marks a word end

    def insert(self, w):
        cur = self.root
        for ch in w:
            cur = cur.setdefault(ch, {})
        cur['$'] = True

    def walk(self, s):
        cur = self.root
        for ch in s:
            cur = cur.get(ch)
            if cur is None:
                return None
        return cur

def main():
    data = sys.stdin.read().split()
    t, out = Trie(), []
    for i in range(1, 1 + 2 * int(data[0]), 2):
        op, w = data[i], data[i + 1]
        if op == 'insert':
            t.insert(w)
        else:
            node = t.walk(w)
            yes = node is not None and (op == 'prefix' or '$' in node)
            out.append('YES' if yes else 'NO')
    print('\n'.join(out))

main()
