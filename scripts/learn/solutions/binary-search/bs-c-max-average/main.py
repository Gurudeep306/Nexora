import sys


def main():
    v = sys.stdin.buffer.read().split()
    n, k = int(v[0]), int(v[1])
    a = list(map(int, v[2:2 + n]))
    lo, hi = float(min(a)), float(max(a))
    for _ in range(60):
        mid = (lo + hi) / 2
        pre, best_min, ok, prev = 0.0, 0.0, False, [0.0]
        for i, x in enumerate(a):
            pre += x - mid
            prev.append(pre)
            if i + 1 >= k:
                best_min = min(best_min, prev[i + 1 - k])
                if pre - best_min >= 0:
                    ok = True
                    break
        if ok:
            lo = mid
        else:
            hi = mid
    print(f"{lo:.6f}")


main()
