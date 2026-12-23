import sys
import heapq


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    posts = [[] for _ in range(501)]       # per user: (time, id), oldest first
    follows = [set() for _ in range(501)]
    clock = 0
    p = 1
    out = []
    for _ in range(q):
        op = t[p]
        if op == 'post':
            clock += 1
            posts[int(t[p + 1])].append((clock, t[p + 2]))
            p += 3
        elif op == 'follow':
            a, b = int(t[p + 1]), int(t[p + 2])
            if a != b:
                follows[a].add(b)
            p += 3
        elif op == 'unfollow':
            follows[int(t[p + 1])].discard(int(t[p + 2]))
            p += 3
        else:
            u = int(t[p + 1])
            p += 2
            heap = []                      # (-time, user, index): newest on top
            for v in follows[u] | {u}:
                if posts[v]:
                    j = len(posts[v]) - 1
                    heap.append((-posts[v][j][0], v, j))
            heapq.heapify(heap)
            feed = []
            while heap and len(feed) < 10:
                _, v, j = heapq.heappop(heap)
                feed.append(posts[v][j][1])
                if j:
                    heapq.heappush(heap, (-posts[v][j - 1][0], v, j - 1))   # next newest from v
            out.append(' '.join(feed) if feed else '-')
    print('\n'.join(out) if out else 'NONE')


main()
