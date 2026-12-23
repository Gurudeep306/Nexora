import sys


def main():
    data = sys.stdin.buffer.read().split()
    k = int(data[0])
    parent = list(range(7))

    def find(x):
        while parent[x] != x:
            x = parent[x]
        return x

    cnt = [0] * 7
    for i in range(k):
        a, b = int(data[1 + 2 * i]), int(data[2 + 2 * i])
        cnt[a] += 1
        cnt[b] += 1
        parent[find(a)] = find(b)
    roots = set(find(x) for x in range(7) if cnt[x])
    odd = sum(c % 2 for c in cnt)
    print('YES' if len(roots) == 1 and odd <= 2 else 'NO')


main()
