import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    cnt = [0] * 101
    for x in v[1:1 + v[0]]:
        cnt[x] += 1
    print('\n'.join(f'{m} {c}' for m, c in enumerate(cnt) if c))


main()
