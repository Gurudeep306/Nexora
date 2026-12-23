import sys


def main():
    a, b = sys.stdin.read().split()[:2]
    need = [0] * 26
    for c in b:
        need[ord(c) - 97] += 1
    A = [ord(c) - 97 for c in a]
    missing, left, best = len(b), 0, None
    for r, c in enumerate(A):
        if need[c] > 0:
            missing -= 1                    # a needed copy arrived
        need[c] -= 1
        if missing == 0:
            while need[A[left]] < 0:        # drop extras on the left
                need[A[left]] += 1
                left += 1
            if best is None or r - left + 1 < best[1]:   # strictly shorter
                best = (left, r - left + 1)
            need[A[left]] += 1              # break it and look further
            missing += 1
            left += 1
    print(a[best[0]:best[0] + best[1]] if best else '-')


main()
