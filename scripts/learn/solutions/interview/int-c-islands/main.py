import sys


def main():
    data = sys.stdin.read().split()
    R, C = int(data[0]), int(data[1])
    g = data[2:2 + R]
    seen = [[False] * C for _ in range(R)]
    islands = 0
    for r in range(R):
        for c in range(C):
            if g[r][c] != '#' or seen[r][c]:
                continue
            islands += 1  # a new island: flood it
            seen[r][c] = True
            st = [(r, c)]
            while st:
                x, y = st.pop()
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < R and 0 <= ny < C and g[nx][ny] == '#' and not seen[nx][ny]:
                        seen[nx][ny] = True  # mark when pushed
                        st.append((nx, ny))
    print(islands)


main()
