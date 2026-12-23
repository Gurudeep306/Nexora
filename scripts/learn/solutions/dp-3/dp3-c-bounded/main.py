import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, W = v[0], v[1]
    dp = [0] * (W + 1)
    qs = [0] * (W + 1)
    keys = [0] * (W + 1)
    for t in range(n):
        w, val, c = v[2 + 3 * t:5 + 3 * t]
        old = dp[:]
        for r in range(min(w, W + 1)):  # one remainder class at a time
            head = tail = 0             # deque of (q, old[x] - q*val), keys decreasing
            q = 0
            for x in range(r, W + 1, w):
                key = old[x] - q * val
                while tail > head and keys[tail - 1] <= key:
                    tail -= 1
                qs[tail] = q
                keys[tail] = key
                tail += 1
                if qs[head] < q - c:    # more than c copies away (at most one leaves per step)
                    head += 1
                dp[x] = keys[head] + q * val
                q += 1
    print(dp[W])

main()
