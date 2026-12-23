import sys


def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    inn, out = [], []              # two stacks: only append, pop and [-1]
    res = []
    for line in lines[1:q + 1]:
        p = line.split()
        if p[0] == 'enqueue':
            inn.append(int(p[1]))
        elif p[0] == 'size':
            res.append(str(len(inn) + len(out)))
        else:
            if not out:            # pour only when out is empty
                while inn:
                    out.append(inn.pop())
            if not out:
                res.append('EMPTY')
            elif p[0] == 'dequeue':
                res.append(str(out.pop()))
            else:
                res.append(str(out[-1]))
    print('\n'.join(res))


main()
