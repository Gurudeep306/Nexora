import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    a = data[2:2 + n]
    left = zeros = best = 0
    for right in range(n):
        if a[right] == b'0':
            zeros += 1
        while zeros > k:  # too many repairs: shrink from the left
            if a[left] == b'0':
                zeros -= 1
            left += 1
        if right - left + 1 > best:
            best = right - left + 1
    print(best)


main()
