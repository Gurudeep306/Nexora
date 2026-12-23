import sys


def main():
    data = sys.stdin.read().split()
    m, A = int(data[0]), int(data[1])
    coins = [int(x) for x in data[2:2 + m]]
    INF = float('inf')
    dp = [0] + [INF] * A  # dp[x] = fewest coins for amount x
    for x in range(1, A + 1):
        best = INF
        for c in coins:
            if c <= x and dp[x - c] + 1 < best:  # c is the last coin
                best = dp[x - c] + 1
        dp[x] = best
    print(dp[A] if dp[A] != INF else -1)


main()
