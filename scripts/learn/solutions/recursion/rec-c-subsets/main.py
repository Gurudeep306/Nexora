s = input().strip()
out = []


def go(start, cur):
    for i in range(start, len(s)):
        w = cur + s[i]
        out.append(w)        # print, then extend
        go(i + 1, w)


go(0, '')
print('\n'.join(out))
