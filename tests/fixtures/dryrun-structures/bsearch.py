a = [1, 3, 5, 7, 9, 11]
target = 7
lo, hi = 0, len(a) - 1
ans = -1
while lo <= hi:
    mid = (lo + hi) // 2
    if a[mid] == target:
        ans = mid
        break
    elif a[mid] < target:
        lo = mid + 1
    else:
        hi = mid - 1
print(ans)
