import sys

def main():
    data = sys.stdin.read().split()
    s, m = data[0], int(data[1])
    root = {}
    for word in data[2:2 + m]:
        cur = root
        for ch in word:
            cur = cur.setdefault(ch, {})
        cur['$'] = True
    n = len(s)
    w = [0] * (n + 1)                           # 1 if the first i letters split into words
    w[0] = 1
    for i in range(n):
        if not w[i]:
            continue
        cur = root
        for j in range(i, n):                   # one walk finds every word starting at i
            cur = cur.get(s[j])
            if cur is None:
                break
            if '$' in cur:
                w[j + 1] = 1
    print('YES' if w[n] else 'NO')

main()
