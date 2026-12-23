import sys

B = 31                                        # bits per number, highest first
nxt = [[0, 0]]                                  # node 0 is the root; 0 also means "no child"

def insert(x):
    cur = 0
    for b in range(B - 1, -1, -1):
        bit = x >> b & 1
        if not nxt[cur][bit]:
            nxt[cur][bit] = len(nxt)
            nxt.append([0, 0])
        cur = nxt[cur][bit]

def best(x):                                    # largest x ^ y over the inserted y
    cur = r = 0
    for b in range(B - 1, -1, -1):
        want = 1 - (x >> b & 1)                 # the opposite bit makes this XOR bit 1
        if nxt[cur][want]:
            cur = nxt[cur][want]
            r |= 1 << b
        else:
            cur = nxt[cur][1 - want]
    return r

def main():
    data = sys.stdin.read().split()
    a = list(map(int, data[1:1 + int(data[0])]))
    for x in a:
        insert(x)
    print(max(best(x) for x in a))

main()
