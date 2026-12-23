import sys
from collections import Counter


def main():
    a, b = sys.stdin.read().split()[:2]
    print("YES" if Counter(a) == Counter(b) else "NO")


main()
