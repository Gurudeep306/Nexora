import sys

def main():
    data = sys.stdin.read().split()
    n, K = int(data[0]), int(data[1])
    B = 30
    nxt, cnt = [[0, 0]], [0]
    total = 0
    for x in map(int, data[2:2 + n]):
        cur = 0                                 # count earlier y with x ^ y < K
        for b in range(B - 1, -1, -1):
            xb, kb = x >> b & 1, K >> b & 1
            if kb:
                if nxt[cur][xb]:
                    total += cnt[nxt[cur][xb]]  # XOR bit 0 < 1: all smaller
                cur = nxt[cur][1 - xb]
            else:
                cur = nxt[cur][xb]
            if not cur:
                break
        cur = 0                                 # then insert x
        for b in range(B - 1, -1, -1):
            bit = x >> b & 1
            if not nxt[cur][bit]:
                nxt[cur][bit] = len(nxt)
                nxt.append([0, 0])
                cnt.append(0)
            cur = nxt[cur][bit]
            cnt[cur] += 1
    print(total)

main()
