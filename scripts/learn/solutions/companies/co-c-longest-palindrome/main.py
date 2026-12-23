s = input().strip()
n = len(s)
bs, bl = 0, 1
for c in range(2 * n - 1):
    lo, hi = c // 2, c // 2 + c % 2        # odd centre or even gap
    while lo >= 0 and hi < n and s[lo] == s[hi]:
        lo -= 1
        hi += 1
    ln, st = hi - lo - 1, lo + 1
    if ln > bl or (ln == bl and st < bs):  # longest, then earliest
        bs, bl = st, ln
print(s[bs:bs + bl])
