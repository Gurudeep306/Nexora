import sys

data = sys.stdin.read().split()
s, m = data[0], int(data[1])
words = set(data[2:2 + m])
n = len(s)
can = [False] * (n + 1)
can[n] = True
for i in range(n - 1, -1, -1):
    can[i] = any(can[j] and s[i:j] in words for j in range(i + 1, n + 1))
res = []


def go(i, parts):
    if i == n:
        res.append(' '.join(parts))
        return
    for j in range(i + 1, n + 1):
        if can[j] and s[i:j] in words:    # only steps that can finish
            parts.append(s[i:j])
            go(j, parts)
            parts.pop()


go(0, [])
res.sort()
print(f"{len(res)}\n" + '\n'.join(res) if res else 0)
