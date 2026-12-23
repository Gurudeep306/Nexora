import sys
from collections import Counter


def main():
    note, mag = sys.stdin.read().split()[:2]
    print('NO' if Counter(note) - Counter(mag) else 'YES')


main()
