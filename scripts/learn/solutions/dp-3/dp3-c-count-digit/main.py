import sys


def count_digit(N, d):                  # times digit d is written in 1..N
    tot = 0
    p = 1
    while p <= N:
        high, cur, low = N // (p * 10), N // p % 10, N % p
        if d == 0:
            if high == 0:
                break
            high -= 1                   # a 0 here needs a non-zero digit above
            tot += high * p + (p if cur > 0 else low + 1)
        else:
            tot += high * p + (p if cur > d else low + 1 if cur == d else 0)
        p *= 10
    return tot


def main():
    v = list(map(int, sys.stdin.read().split()))
    q = v[0]
    print('\n'.join(str(count_digit(v[1 + 2 * i], v[2 + 2 * i])) for i in range(q)))

main()
