import sys
from collections import Counter


def main():
    s = sys.stdin.readline().strip()
    c = Counter(s)
    print(''.join(ch * c[ch] for ch in sorted(c, key=lambda x: (-c[x], x))))


main()
