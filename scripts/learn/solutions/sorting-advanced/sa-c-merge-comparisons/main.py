import sys


def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, a = v[0], v[1:1 + v[0]]
    tmp = [0] * n
    cnt = 0
    # bottom-up over the same splits as the recursion: an explicit stack in post-order
    stack = [(0, n - 1, False)]
    while stack:
        lo, hi, merged = stack.pop()
        if lo >= hi:
            continue
        mid = (lo + hi) // 2
        if not merged:
            stack.append((lo, hi, True))
            stack.append((mid + 1, hi, False))
            stack.append((lo, mid, False))
            continue
        i, j, k = lo, mid + 1, lo
        while i <= mid and j <= hi:
            cnt += 1
            if a[i] <= a[j]:
                tmp[k] = a[i]; i += 1
            else:
                tmp[k] = a[j]; j += 1
            k += 1
        while i <= mid:
            tmp[k] = a[i]; i += 1; k += 1
        while j <= hi:
            tmp[k] = a[j]; j += 1; k += 1
        a[lo:hi + 1] = tmp[lo:hi + 1]
    print(cnt)


main()
