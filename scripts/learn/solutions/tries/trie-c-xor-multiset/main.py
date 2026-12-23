import sys

B = 30
nxt = [[0, 0]]
cnt = [0]

def change(x, d):                               # add d copies of x
    cur = 0
    for b in range(B - 1, -1, -1):
        bit = x >> b & 1
        if not nxt[cur][bit]:
            nxt[cur][bit] = len(nxt)
            nxt.append([0, 0])
            cnt.append(0)
        cur = nxt[cur][bit]
        cnt[cur] += d

def best(x):
    cur = r = 0
    for b in range(B - 1, -1, -1):
        want = 1 - (x >> b & 1)
        c = nxt[cur][want]
        if c and cnt[c] > 0:                    # a branch counts only if it still holds numbers
            cur = c
            r |= 1 << b
        else:
            cur = nxt[cur][1 - want]
    return r

def main():
    data = sys.stdin.read().split()
    change(0, 1)
    out = []
    for i in range(1, 1 + 2 * int(data[0]), 2):
        op, x = data[i], int(data[i + 1])
        if op == '+':
            change(x, 1)
        elif op == '-':
            change(x, -1)
        else:
            out.append(best(x))
    print('\n'.join(map(str, out)))

main()
