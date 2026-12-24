import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    key = [int(x) for x in data[1:1 + n]]
    pos = 1 + n  # the next unread token
    # node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root
    L = [-1] * n
    R = [-1] * n
    for i in range(1, n):  # insert the keys in input order
        k = key[i]
        cur = 0
        while True:
            if k < key[cur]:
                if L[cur] < 0:
                    L[cur] = i
                    break
                cur = L[cur]
            else:
                if R[cur] < 0:
                    R[cur] = i
                    break
                cur = R[cur]
    q = int(data[pos])
    out = []
    for t in data[pos + 1:pos + 1 + q]:
        x = int(t)
        nid = len(key)
        key.append(x)
        L.append(-1)
        R.append(-1)
        cur = 0
        while True:
            if x < key[cur]:
                if L[cur] < 0:
                    L[cur] = nid
                    out.append(f'{key[cur]} L')
                    break
                cur = L[cur]
            else:
                if R[cur] < 0:
                    R[cur] = nid
                    out.append(f'{key[cur]} R')
                    break
                cur = R[cur]
    print('\n'.join(out))


main()
