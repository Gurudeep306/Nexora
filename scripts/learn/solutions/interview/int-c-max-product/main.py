import sys


def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    a = list(map(int, data[1:1 + n]))
    hi = lo = best = a[0]  # largest and smallest product ending here
    for x in a[1:]:
        hi, lo = max(x, hi * x, lo * x), min(x, hi * x, lo * x)  # both from the old values
        best = max(best, hi)
    print(best)


main()
