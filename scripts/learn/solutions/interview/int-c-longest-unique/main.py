import sys


def main():
    s = sys.stdin.readline().strip()
    last = {}  # last index of each character
    left = best = 0
    for right, c in enumerate(s):
        if last.get(c, -1) >= left:  # repeat inside the window: jump past it
            left = last[c] + 1
        last[c] = right
        if right - left + 1 > best:
            best = right - left + 1
    print(best)


main()
