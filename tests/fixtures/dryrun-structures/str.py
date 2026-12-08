s = "level"
l, r = 0, len(s) - 1
ok = True
while l < r:
    if s[l] != s[r]:
        ok = False
        break
    l += 1
    r -= 1
print(ok)
