import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    c = 0
    w = 1
    while w < n:                       # bottom-up merge sort
        out = []
        for lo in range(0, n, 2 * w):
            left, right = a[lo:lo + w], a[lo + w:lo + 2 * w]
            i = j = 0
            nl = len(left)
            while i < nl and j < len(right):
                if left[i] <= right[j]:     # ties: left first
                    out.append(left[i])
                    i += 1
                else:
                    c += nl - i              # right[j] beats the rest of the left half
                    out.append(right[j])
                    j += 1
            out.extend(left[i:])
            out.extend(right[j:])
        a = out
        w *= 2
    print(c)


main()
