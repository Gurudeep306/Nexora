import sys


def main():
    parts = sys.stdin.read().split()
    n, L = int(parts[0]), int(parts[1])
    codes = parts[2:2 + n]
    for p in range(L - 1, -1, -1):          # LSD radix sort on characters
        buckets = {}
        for c in codes:
            buckets.setdefault(c[p], []).append(c)
        codes = [c for ch in sorted(buckets) for c in buckets[ch]]
    print('\n'.join(codes))


main()
