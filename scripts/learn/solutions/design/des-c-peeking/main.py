import sys


class PeekingIterator:
    def __init__(self, it):
        self.it = it
        self._fill()

    def _fill(self):                       # read one value ahead into the cache
        self.cached = next(self.it, None)
        self.has = self.cached is not None

    def hasNext(self):
        return self.has

    def peek(self):
        return self.cached

    def next(self):
        r = self.cached
        self._fill()
        return r


def main():
    t = sys.stdin.read().split()
    n = int(t[0])
    pk = PeekingIterator(iter(t[1:1 + n]))
    q = int(t[1 + n])
    out = []
    for op in t[2 + n:2 + n + q]:
        if op == 'hasNext':
            out.append('true' if pk.hasNext() else 'false')
        elif not pk.hasNext():
            out.append('NONE')
        else:
            out.append(pk.peek() if op == 'peek' else pk.next())
    print('\n'.join(out))


main()
