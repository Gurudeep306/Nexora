import sys

s = sys.stdin.readline().strip()
res = []


def ok(p):
    return 1 <= len(p) <= 3 and (p == '0' or p[0] != '0') and int(p) <= 255


def go(i, parts):
    if len(parts) == 4:
        if i == len(s):
            res.append('.'.join(parts))
        return
    for ln in (1, 2, 3):
        p = s[i:i + ln]
        if i + ln <= len(s) and ok(p):       # refuse a bad part at once
            go(i + ln, parts + [p])


if len(s) <= 12:
    go(0, [])
res.sort()
print(f"{len(res)}\n" + '\n'.join(res) if res else 0)
