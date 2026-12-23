import sys


def main():
    t = sys.stdin.read().split()
    hist = [t[0]]
    q = int(t[1])
    p = 2
    cur = last = 0
    out = []
    for _ in range(q):
        op = t[p]
        if op == 'visit':
            cur += 1
            if cur < len(hist):
                hist[cur] = t[p + 1]
            else:
                hist.append(t[p + 1])
            last = cur                  # forward history is gone
        else:
            k = int(t[p + 1])
            cur = max(0, cur - k) if op == 'back' else min(last, cur + k)
            out.append(hist[cur])
        p += 2
    print('\n'.join(out) if out else 'NONE')


main()
