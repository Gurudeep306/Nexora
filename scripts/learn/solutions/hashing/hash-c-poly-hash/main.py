import sys

MOD = 10**9 + 7


def main():
    data = sys.stdin.read().split()
    q = int(data[0])
    out = []
    for w in data[1:1 + q]:
        h = 0
        for c in w:
            h = (h * 31 + ord(c) - 96) % MOD
        out.append(h)
    print('\n'.join(map(str, out)))


main()
