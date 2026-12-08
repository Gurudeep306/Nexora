from collections import deque
g = ["..#", ".#.", "..."]
R, C = 3, 3
seen = [[False] * C for _ in range(R)]
q = deque([(0, 0)])
seen[0][0] = True
steps = 0
while q:
    r, c = q.popleft()
    steps += 1
    for dr, dc in [(1, 0), (0, 1)]:
        nr, nc = r + dr, c + dc
        if nr < R and nc < C and g[nr][nc] == '.' and not seen[nr][nc]:
            seen[nr][nc] = True
            q.append((nr, nc))
print(steps)
