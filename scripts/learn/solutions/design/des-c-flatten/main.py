import sys


def parse(s):
    open_, root, num = [], None, ''
    for ch in s:
        if ch == '[':
            new = []
            if open_:
                open_[-1].append(new)
            else:
                root = new
            open_.append(new)
        elif ch in ',]':
            if num:
                open_[-1].append(int(num))
                num = ''
            if ch == ']':
                open_.pop()
        elif ch != ' ':
            num += ch
    return root


class NestedIterator:
    def __init__(self, nested):
        self.st = [[nested, 0]]            # a stack of (list, index)

    def hasNext(self):
        while self.st:
            top = self.st[-1]
            lst, i = top
            if i == len(lst):
                self.st.pop()
            elif isinstance(lst[i], list):
                top[1] += 1
                self.st.append([lst[i], 0])   # go down into the sub-list
            else:
                return True
        return False

    def next(self):
        self.hasNext()
        top = self.st[-1]
        top[1] += 1
        return top[0][top[1] - 1]


def main():
    it = NestedIterator(parse(sys.stdin.readline().strip()))
    out = []
    while it.hasNext():
        out.append(it.next())
    print(' '.join(map(str, out)) if out else 'EMPTY')


main()
