import sys


def main():
    t = sys.stdin.read().split()
    cap = [int(t[0]), int(t[1]), int(t[2])]
    used = [0, 0, 0]
    q = int(t[3])
    out = []
    for i in range(q):
        op, k = t[4 + 2 * i], int(t[5 + 2 * i]) - 1
        if op == 'park':
            r = used[k] < cap[k]
            if r:
                used[k] += 1
        else:
            r = used[k] > 0
            if r:
                used[k] -= 1
        out.append('true' if r else 'false')
    print('\n'.join(out))


main()
