n = int(input())
out = []


def go(cur):
    if len(cur) == n:
        out.append(cur)
        return
    go(cur + '0')
    if not cur or cur[-1] == '0':      # a 1 may follow only a 0
        go(cur + '1')


go('')
print('\n'.join(out))
