import sys


def main():
    a, b = sys.stdin.read().split()[:2]
    prev = list(range(len(b) + 1))           # "" -> first j letters: j inserts
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)             # first i letters -> "": i deletes
        ai = a[i - 1]
        for j in range(1, len(b) + 1):
            if ai == b[j - 1]:
                cur[j] = prev[j - 1]                                   # last letters match: free
            else:
                cur[j] = 1 + min(prev[j - 1], prev[j], cur[j - 1])     # replace, delete, insert
        prev = cur
    print(prev[-1])


main()
