n = int(input())
out = []


def go(cur, opened, closed):
    if len(cur) == 2 * n:
        out.append(cur)
        return
    if opened < n:
        go(cur + '(', opened + 1, closed)
    if closed < opened:
        go(cur + ')', opened, closed + 1)


go('', 0, 0)
print('\n'.join(out))
