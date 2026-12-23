s = input().strip()
used = [False] * len(s)
out = []


def go(cur):
    if len(cur) == len(s):
        out.append(cur)
        return
    for i, ch in enumerate(s):
        if not used[i]:
            used[i] = True
            go(cur + ch)
            used[i] = False        # undo the choice


go('')
print('\n'.join(out))
