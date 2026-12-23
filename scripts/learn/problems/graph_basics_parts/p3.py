# Lessons: bipartite, grids-as-graphs, multi-source-bfs.

# ───────────────────────── Bipartite ─────────────────────────


def two_colour(n, adj):
    """Colours 1/2 per node, the smallest node of each component getting 1; None if impossible."""
    col = [0] * (n + 1)
    for s in range(1, n + 1):
        if col[s]:
            continue
        col[s] = 1
        q = [s]
        for u in q:
            for v in adj[u]:
                if not col[v]:
                    col[v] = 3 - col[u]
                    q.append(v)
                elif col[v] == col[u]:
                    return None
    return col


def sol_bipartite(s):
    n, edges, _ = read_graph(s)
    return 'YES' if two_colour(n, adj_of(n, edges)) else 'NO'


def gen_bip(n, m, ok):
    side = [random.randint(0, 1) for _ in range(n + 1)]
    e = set()
    tries = 0
    while len(e) < m and tries < 20 * m:
        tries += 1
        u, v = random.randint(1, n), random.randint(1, n)
        if u != v and side[u] != side[v]:
            e.add((min(u, v), max(u, v)))
    if not ok:
        for _ in range(100):
            u, v = random.randint(1, n), random.randint(1, n)
            if u != v and side[u] == side[v] and (min(u, v), max(u, v)) not in e:
                e.add((min(u, v), max(u, v)))
                break
    e = [(u, v) if random.random() < 0.5 else (v, u) for u, v in e]
    random.shuffle(e)
    return graph_text(n, e)


add('gb-c-bipartite', 'Two sides?', T, 'bipartite', 1100, ['graphs', 'bfs', 'bipartite'],
    '<p>Can the nodes of an undirected graph be split into two groups so that every edge joins nodes of different groups?</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>YES or NO.</p>', sol_bipartite,
    [graph_text(4, [(1, 2), (2, 3), (3, 4), (4, 1)]), graph_text(3, [(1, 2), (2, 3), (3, 1)])],
    [graph_text(1, []), graph_text(2, [(1, 2)]), graph_text(7, [(1, 2), (3, 4), (4, 5), (5, 6), (6, 7), (7, 3)])],
    lambda: gen_bip(random.randint(2, 200), random.randint(1, 300), random.random() < 0.5),
    large=lambda: gen_bip(15000, 20000, False))


def sol_teams(s):
    n, edges, _ = read_graph(s)
    col = two_colour(n, adj_of(n, edges))
    return fmt(col[1:]) if col else 'IMPOSSIBLE'


add('gb-c-two-teams', 'Split into two teams', T, 'bipartite', 1200, ['graphs', 'bfs', 'bipartite'],
    '<p>n students are to be split into team 1 and team 2. Each of m pairs of friends must be in <b>different</b> teams. Print a valid split, or <code>IMPOSSIBLE</code>.</p><p>To make the answer unique, the smallest-numbered student of each connected group goes to team 1.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>n numbers (1 or 2), the team of each student, or IMPOSSIBLE.</p>', sol_teams,
    [graph_text(5, [(1, 2), (1, 3), (4, 5)]), graph_text(3, [(1, 2), (2, 3), (1, 3)])],
    [graph_text(1, []), graph_text(3, [(3, 2)]), graph_text(4, [(4, 1), (1, 2), (2, 3), (3, 4)])],
    lambda: gen_bip(random.randint(2, 200), random.randint(1, 300), random.random() < 0.7),
    large=lambda: gen_bip(15000, 20000, True))


def sol_max_team(s):
    n, edges, _ = read_graph(s)
    adj = adj_of(n, edges)
    col = two_colour(n, adj)
    if not col:
        return '-1'
    comp, c = comp_labels(n, adj)
    a = [0] * (c + 1)
    b = [0] * (c + 1)
    for x in range(1, n + 1):
        if col[x] == 1:
            a[comp[x]] += 1
        else:
            b[comp[x]] += 1
    return str(sum(max(a[i], b[i]) for i in range(1, c + 1)))


add('gb-c-max-team', 'Biggest possible team', T, 'bipartite', 1500, ['graphs', 'bipartite', 'components', 'greedy'],
    '<p>As before, each of m pairs of rivals must be split between team 1 and team 2. You get to choose the split. What is the largest number of students team 1 can have? Print -1 if no valid split exists.</p><p>Each connected group can be flipped on its own.</p>',
    GRAPH_SPEC + '<p>1 ≤ n ≤ 10<sup>5</sup>, 0 ≤ m ≤ 2·10<sup>5</sup>.</p>',
    '<p>One integer.</p>', sol_max_team,
    [graph_text(6, [(1, 2), (1, 3), (4, 5)])],
    [graph_text(1, []), graph_text(3, [(1, 2), (2, 3), (3, 1)]), graph_text(4, [(1, 2), (3, 4)])],
    lambda: gen_bip(random.randint(2, 200), random.randint(1, 250), random.random() < 0.8),
    large=lambda: gen_bip(15000, 15000, True))

# ───────────────────────── Grids as graphs ─────────────────────────


def sol_flood(s):
    lines = s.split('\n')
    R, C = map(int, lines[0].split())
    g = [lines[1 + i].split() for i in range(R)]
    sr, sc, newc = lines[1 + R].split()
    sr, sc = int(sr), int(sc)
    old = g[sr][sc]
    if old != newc:
        st = [(sr, sc)]
        g[sr][sc] = newc
        while st:
            r, c = st.pop()
            for dr, dc in DIR4:
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == old:
                    g[nr][nc] = newc
                    st.append((nr, nc))
    return '\n'.join(' '.join(row) for row in g)


def gen_flood(R, C, k):
    g = [[str(random.randint(0, k)) for _ in range(C)] for _ in range(R)]
    return f"{R} {C}\n" + '\n'.join(' '.join(r) for r in g) + f"\n{random.randint(0, R - 1)} {random.randint(0, C - 1)} {random.randint(0, k)}\n"


add('gb-c-flood-fill', 'Paint bucket', T, 'grids-as-graphs', 900, ['grid', 'dfs', 'flood fill'],
    '<p>An image is a grid of colours (small integers). The paint bucket at (r, c) with colour x recolours the cell (r, c) and every cell connected to it (up, down, left, right) through cells of the <b>same original colour</b>. Print the image afterwards.</p>',
    '<p>The first line has R and C (1 ≤ R, C ≤ 300). Each of the next R lines has C integers between 0 and 9. The last line has r, c (0-based) and x (0 ≤ x ≤ 9).</p>',
    '<p>The new image: R lines of C integers.</p>', sol_flood,
    ["3 3\n1 1 1\n1 1 0\n1 0 1\n1 1 2\n"],
    ["1 1\n5\n0 0 5\n", "2 2\n0 0\n0 0\n1 1 3\n", "2 3\n1 2 1\n1 1 1\n0 2 1\n"],
    lambda: gen_flood(random.randint(1, 20), random.randint(1, 20), random.randint(1, 3)),
    large=lambda: gen_flood(300, 300, 1))


def islands_of(R, C, g, land='1'):
    seen = [[False] * C for _ in range(R)]
    sizes = []
    for r in range(R):
        for c in range(C):
            if g[r][c] == land and not seen[r][c]:
                seen[r][c] = True
                st = [(r, c)]
                k = 0
                while st:
                    y, x = st.pop()
                    k += 1
                    for dy, dx in DIR4:
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == land and not seen[ny][nx]:
                            seen[ny][nx] = True
                            st.append((ny, nx))
                sizes.append(k)
    return sizes


def sol_islands(s):
    R, C, g, _, _ = read_grid(s)
    return str(len(islands_of(R, C, g)))


def gen_land(R, C, p):
    return grid_text(rand_rows(R, C, lambda: '1' if random.random() < p else '0'))


GRID01 = GRID_SPEC + '<p>Each character is 1 (land) or 0 (water). 1 ≤ R, C ≤ 500.</p>'

add('gb-c-islands', 'Number of islands', T, 'grids-as-graphs', 1000, ['grid', 'dfs', 'bfs', 'components'],
    '<p>Count the islands in a map. An island is a group of land cells joined up, down, left or right (not diagonally).</p>',
    GRID01, '<p>One integer.</p>', sol_islands,
    [grid_text(['11000', '11000', '00100', '00011'])],
    [grid_text(['0']), grid_text(['1']), grid_text(['101', '010', '101']), grid_text(['111', '111'])],
    lambda: gen_land(random.randint(1, 30), random.randint(1, 30), random.random() * 0.7),
    large=lambda: gen_land(400, 400, 0.6))


def sol_max_island(s):
    R, C, g, _, _ = read_grid(s)
    return str(max(islands_of(R, C, g), default=0))


add('gb-c-max-island', 'Largest island', T, 'grids-as-graphs', 1100, ['grid', 'dfs', 'components'],
    '<p>Print the area (number of cells) of the largest island, or 0 if there is no land. Cells join up, down, left and right.</p>',
    GRID01, '<p>One integer.</p>', sol_max_island,
    [grid_text(['0010000', '0111000', '0000011', '0100011'])],
    [grid_text(['0']), grid_text(['00', '00']), grid_text(['1'])],
    lambda: gen_land(random.randint(1, 30), random.randint(1, 30), random.random() * 0.7),
    large=lambda: gen_land(400, 400, 0.58))


def sol_perimeter(s):
    R, C, g, _, _ = read_grid(s)
    p = 0
    for r in range(R):
        for c in range(C):
            if g[r][c] == '1':
                for dr, dc in DIR4:
                    nr, nc = r + dr, c + dc
                    if not (0 <= nr < R and 0 <= nc < C) or g[nr][nc] == '0':
                        p += 1
    return str(p)


def gen_one_island(R, C, k):
    g = [['0'] * C for _ in range(R)]
    r, c = random.randint(0, R - 1), random.randint(0, C - 1)
    g[r][c] = '1'
    cells = [(r, c)]
    for _ in range(k):
        y, x = random.choice(cells)
        dy, dx = random.choice(DIR4)
        if 0 <= y + dy < R and 0 <= x + dx < C and g[y + dy][x + dx] == '0':
            g[y + dy][x + dx] = '1'
            cells.append((y + dy, x + dx))
    return grid_text([''.join(row) for row in g])


add('gb-c-perimeter', 'Coastline length', T, 'grids-as-graphs', 1000, ['grid', 'counting'],
    '<p>The map has exactly one island (land cells joined up, down, left, right), possibly with lakes inside. Each cell is a 1 × 1 square. Print the length of the island\'s outline: every side of a land cell that touches water or the edge of the map counts 1.</p>',
    GRID01, '<p>One integer.</p>', sol_perimeter,
    [grid_text(['0100', '1110', '0100', '1100'])],
    [grid_text(['1']), grid_text(['11']), grid_text(['111', '101', '111'])],
    lambda: gen_one_island(random.randint(1, 30), random.randint(1, 30), random.randint(0, 200)),
    large=lambda: gen_one_island(400, 400, 60000))


def sol_surrounded(s):
    R, C, g, _, _ = read_grid(s)
    safe = [[False] * C for _ in range(R)]
    st = []
    for r in range(R):
        for c in range(C):
            if (r in (0, R - 1) or c in (0, C - 1)) and g[r][c] == 'O' and not safe[r][c]:
                safe[r][c] = True
                st.append((r, c))
    while st:
        y, x = st.pop()
        for dy, dx in DIR4:
            ny, nx = y + dy, x + dx
            if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == 'O' and not safe[ny][nx]:
                safe[ny][nx] = True
                st.append((ny, nx))
    return '\n'.join(''.join('O' if g[r][c] == 'O' and safe[r][c] else 'X' for c in range(C)) for r in range(R))


add('gb-c-surrounded', 'Capture the surrounded', T, 'grids-as-graphs', 1300, ['grid', 'dfs', 'flood fill'],
    '<p>A board has X and O cells. A group of O cells (joined up, down, left, right) is <b>captured</b> if none of its cells is on the border of the board; captured O cells become X. Print the board after capturing.</p>',
    GRID_SPEC + '<p>Each character is X or O. 1 ≤ R, C ≤ 500.</p>', '<p>The board after capturing.</p>', sol_surrounded,
    [grid_text(['XXXX', 'XOOX', 'XXOX', 'XOXX'])],
    [grid_text(['O']), grid_text(['X']), grid_text(['OOO', 'OOO', 'OOO']), grid_text(['XXX', 'XOX', 'XXX'])],
    lambda: grid_text(rand_rows(random.randint(1, 30), random.randint(1, 30), lambda: 'O' if random.random() < 0.55 else 'X')),
    large=lambda: grid_text(rand_rows(400, 400, lambda: 'O' if random.random() < 0.55 else 'X')))


def sol_enclaves(s):
    R, C, g, _, _ = read_grid(s)
    out = sol_surrounded(grid_text([''.join('O' if ch == '1' else 'X' for ch in row) for row in g]))
    total = sum(row.count('1') for row in g)
    return str(total - out.count('O'))


add('gb-c-enclaves', 'Stuck on land', T, 'grids-as-graphs', 1200, ['grid', 'dfs', 'flood fill'],
    '<p>From a land cell you may walk up, down, left or right onto land, or walk off the map from a land cell on the border. Count the land cells from which you can <b>never</b> walk off the map.</p>',
    GRID01, '<p>One integer.</p>', sol_enclaves,
    [grid_text(['0000', '1010', '0110', '0000'])],
    [grid_text(['1']), grid_text(['000', '010', '000']), grid_text(['111', '111', '111'])],
    lambda: gen_land(random.randint(1, 30), random.randint(1, 30), random.random() * 0.7),
    large=lambda: gen_land(400, 400, 0.55))


def sol_maze(s):
    R, C, g, _, _ = read_grid(s)
    for r in range(R):
        for c in range(C):
            if g[r][c] == 'S':
                sr, sc = r, c
    dist = [[-1] * C for _ in range(R)]
    dist[sr][sc] = 0
    q = deque([(sr, sc)])
    while q:
        r, c = q.popleft()
        if g[r][c] == 'E':
            return str(dist[r][c])
        for dr, dc in DIR4:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and g[nr][nc] != '#' and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return '-1'


def gen_maze(R, C, p):
    rows = [[('#' if random.random() < p else '.') for _ in range(C)] for _ in range(R)]
    cells = [(r, c) for r in range(R) for c in range(C)]
    (a, b), (x, y) = random.sample(cells, 2) if len(cells) > 1 else (cells[0], cells[0])
    rows[a][b] = 'S'
    rows[x][y] = 'E'
    return grid_text([''.join(r) for r in rows])


add('gb-c-maze', 'Escape the maze', T, 'grids-as-graphs', 1200, ['grid', 'bfs', 'shortest path'],
    '<p>A maze has open cells <code>.</code>, walls <code>#</code>, one start <code>S</code> and one exit <code>E</code>. Each move goes to an open cell up, down, left or right. Print the fewest moves from S to E, or -1.</p>',
    GRID_SPEC + '<p>The grid has exactly one S and one E. 1 ≤ R, C ≤ 500, R·C ≥ 2.</p>', '<p>One integer.</p>', sol_maze,
    [grid_text(['S.#.', '..#E', '#...'])],
    [grid_text(['SE']), grid_text(['S#E']), grid_text(['S', '.', 'E']), grid_text(['S..', '###', '..E'])],
    lambda: gen_maze(random.randint(1, 30), random.randint(2, 30), random.random() * 0.4),
    large=lambda: gen_maze(400, 400, 0.25))


def sol_distinct(s):
    R, C, g, _, _ = read_grid(s)
    seen = [[False] * C for _ in range(R)]
    shapes = set()
    for r in range(R):
        for c in range(C):
            if g[r][c] == '1' and not seen[r][c]:
                seen[r][c] = True
                st = [(r, c)]
                cells = []
                while st:
                    y, x = st.pop()
                    cells.append((y - r, x - c))
                    for dy, dx in DIR4:
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == '1' and not seen[ny][nx]:
                            seen[ny][nx] = True
                            st.append((ny, nx))
                shapes.add(tuple(sorted(cells)))
    return str(len(shapes))


def gen_shapes(R, C):
    g = [['0'] * C for _ in range(R)]
    stamps = [[(0, 0)], [(0, 0), (0, 1)], [(0, 0), (1, 0)], [(0, 0), (0, 1), (1, 0)], [(0, 0), (1, 0), (1, 1)], [(0, 0), (0, 1), (1, 1)]]
    for _ in range(R * C // 6):
        st = random.choice(stamps)
        r, c = random.randint(0, R - 2), random.randint(0, C - 2)
        ok = all(0 <= r + y < R and 0 <= c + x < C for y, x in st)
        if ok:
            for y, x in st:
                g[r + y][c + x] = '1'
    return grid_text([''.join(row) for row in g])


add('gb-c-distinct-islands', 'Different island shapes', T, 'grids-as-graphs', 1600, ['grid', 'dfs', 'hashing'],
    '<p>Two islands have the same shape if one can be slid onto the other (moved up, down, left or right, without turning or flipping). How many different shapes appear among the islands? Cells join up, down, left and right.</p>',
    GRID01, '<p>One integer.</p>', sol_distinct,
    [grid_text(['11011', '10000', '00001', '11011'])],
    [grid_text(['0']), grid_text(['1']), grid_text(['101', '000', '101']), grid_text(['110', '000', '011'])],
    lambda: gen_shapes(random.randint(2, 30), random.randint(2, 30)),
    large=lambda: gen_shapes(300, 300))


def sol_two_oceans(s):
    lines = s.split('\n')
    R, C = map(int, lines[0].split())
    h = [list(map(int, lines[1 + i].split())) for i in range(R)]

    def reach(starts):
        ok = [[False] * C for _ in range(R)]
        st = []
        for r, c in starts:
            if not ok[r][c]:
                ok[r][c] = True
                st.append((r, c))
        while st:
            y, x = st.pop()
            for dy, dx in DIR4:
                ny, nx = y + dy, x + dx
                if 0 <= ny < R and 0 <= nx < C and not ok[ny][nx] and h[ny][nx] >= h[y][x]:
                    ok[ny][nx] = True
                    st.append((ny, nx))
        return ok
    a = reach([(0, c) for c in range(C)] + [(r, 0) for r in range(R)])
    b = reach([(R - 1, c) for c in range(C)] + [(r, C - 1) for r in range(R)])
    return str(sum(1 for r in range(R) for c in range(C) if a[r][c] and b[r][c]))


def gen_heights(R, C, k):
    return f"{R} {C}\n" + '\n'.join(' '.join(str(random.randint(0, k)) for _ in range(C)) for _ in range(R)) + "\n"


add('gb-c-two-oceans', 'Water to both seas', T, 'grids-as-graphs', 1500, ['grid', 'dfs', 'multi-source'],
    '<p>An island is a grid of heights. The west sea touches the top and left edges; the east sea touches the bottom and right edges. Rain on a cell flows to a neighbour (up, down, left, right) whose height is <b>less than or equal</b>, and from an edge cell into the sea it touches. Count the cells from which water can reach both seas.</p><p>Hint: search uphill from each sea instead of downhill from every cell.</p>',
    '<p>The first line has R and C (1 ≤ R, C ≤ 300). Each of the next R lines has C heights (0 ≤ h ≤ 10<sup>5</sup>).</p>',
    '<p>One integer.</p>', sol_two_oceans,
    ["5 5\n1 2 2 3 5\n3 2 3 4 4\n2 4 5 3 1\n6 7 1 4 5\n5 1 1 2 4\n"],
    ["1 1\n7\n", "2 2\n1 1\n1 1\n", "3 3\n3 3 3\n3 1 3\n3 3 3\n"],
    lambda: gen_heights(random.randint(1, 25), random.randint(1, 25), random.choice([3, 10, 1000])),
    large=lambda: gen_heights(300, 300, 50))

# ───────────────────────── Multi-source BFS ─────────────────────────


def sol_rotting(s):
    R, C, g, _, _ = read_grid(s)
    q = deque()
    fresh = 0
    for r in range(R):
        for c in range(C):
            if g[r][c] == '2':
                q.append((r, c))
            elif g[r][c] == '1':
                fresh += 1
    minutes = 0
    while q and fresh:
        minutes += 1
        for _ in range(len(q)):
            r, c = q.popleft()
            for dr, dc in DIR4:
                nr, nc = r + dr, c + dc
                if 0 <= nr < R and 0 <= nc < C and g[nr][nc] == '1':
                    g[nr][nc] = '2'
                    fresh -= 1
                    q.append((nr, nc))
    return str(minutes if fresh == 0 else -1)


def gen_oranges(R, C, p_empty, p_rot):
    def pick():
        x = random.random()
        return '0' if x < p_empty else ('2' if x < p_empty + p_rot else '1')
    return grid_text(rand_rows(R, C, pick))


add('gb-c-rotting', 'Rotting oranges', T, 'multi-source-bfs', 1200, ['grid', 'bfs', 'multi-source'],
    '<p>Each cell is empty (0), holds a fresh orange (1) or a rotten one (2). Every minute, each fresh orange next to a rotten one (up, down, left, right) becomes rotten. How many minutes until no fresh orange is left? Print -1 if that never happens, and 0 if there are no fresh oranges at the start.</p>',
    GRID_SPEC + '<p>Each character is 0, 1 or 2. 1 ≤ R, C ≤ 500.</p>', '<p>One integer.</p>', sol_rotting,
    [grid_text(['211', '110', '011']), grid_text(['211', '011', '101'])],
    [grid_text(['0']), grid_text(['2']), grid_text(['1']), grid_text(['21', '12'])],
    lambda: gen_oranges(random.randint(1, 30), random.randint(1, 30), random.random() * 0.3, random.random() * 0.1),
    large=lambda: gen_oranges(400, 400, 0.1, 0.0005))


def sol_nearest(s):
    R, C, g, _, _ = read_grid(s)
    dist = [[-1] * C for _ in range(R)]
    q = deque()
    for r in range(R):
        for c in range(C):
            if g[r][c] == '1':
                dist[r][c] = 0
                q.append((r, c))
    while q:
        r, c = q.popleft()
        for dr, dc in DIR4:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and dist[nr][nc] == -1:
                dist[nr][nc] = dist[r][c] + 1
                q.append((nr, nc))
    return '\n'.join(' '.join(map(str, row)) for row in dist)


def gen_sources(R, C, p):
    rows = [[('1' if random.random() < p else '0') for _ in range(C)] for _ in range(R)]
    rows[random.randint(0, R - 1)][random.randint(0, C - 1)] = '1'
    return grid_text([''.join(r) for r in rows])


add('gb-c-nearest-one', 'Distance to the nearest 1', T, 'multi-source-bfs', 1200, ['grid', 'bfs', 'multi-source'],
    '<p>For every cell of a 0/1 grid, print the number of moves (up, down, left, right) to the nearest cell holding 1. There is at least one 1.</p>',
    GRID_SPEC + '<p>Each character is 0 or 1. 1 ≤ R, C ≤ 300.</p>', '<p>R lines of C integers.</p>', sol_nearest,
    [grid_text(['000', '010', '111'])],
    [grid_text(['1']), grid_text(['1000000']), grid_text(['0', '0', '1'])],
    lambda: gen_sources(random.randint(1, 25), random.randint(1, 25), random.random() * 0.2),
    large=lambda: gen_sources(250, 250, 0.001))


def sol_far_land(s):
    R, C, g, _, _ = read_grid(s)
    out = sol_nearest(s)
    if all(ch == '1' for row in g for ch in row) or all(ch == '0' for row in g for ch in row):
        return '-1'
    return str(max(int(x) for x in out.split()))


def gen_far(R, C, p):
    if random.random() < 0.1:
        return grid_text(['0' * C] * R)
    return gen_sources(R, C, p)


add('gb-c-far-land', 'Farthest from land', T, 'multi-source-bfs', 1300, ['grid', 'bfs', 'multi-source'],
    '<p>In a grid of land (1) and water (0), find the water cell whose distance to the nearest land cell is as large as possible, and print that distance (moves up, down, left, right). If there is no water or no land, print -1.</p>',
    GRID01.replace('1 ≤ R, C ≤ 500', '1 ≤ R, C ≤ 300'), '<p>One integer.</p>', sol_far_land,
    [grid_text(['101', '000', '101']), grid_text(['100', '000', '000'])],
    [grid_text(['1']), grid_text(['0']), grid_text(['11', '11']), grid_text(['00', '00'])],
    lambda: gen_far(random.randint(1, 25), random.randint(1, 25), random.random() * 0.2),
    large=lambda: gen_far(250, 250, 0.0005))


def sol_bridge(s):
    R, C, g, _, _ = read_grid(s)
    seen = [[False] * C for _ in range(R)]
    q = deque()
    found = False
    for r in range(R):
        if found:
            break
        for c in range(C):
            if g[r][c] == '1':
                st = [(r, c)]
                seen[r][c] = True
                while st:
                    y, x = st.pop()
                    q.append((y, x))
                    for dy, dx in DIR4:
                        ny, nx = y + dy, x + dx
                        if 0 <= ny < R and 0 <= nx < C and g[ny][nx] == '1' and not seen[ny][nx]:
                            seen[ny][nx] = True
                            st.append((ny, nx))
                found = True
                break
    dist = [[-1] * C for _ in range(R)]
    for y, x in q:
        dist[y][x] = 0
    while q:
        y, x = q.popleft()
        for dy, dx in DIR4:
            ny, nx = y + dy, x + dx
            if 0 <= ny < R and 0 <= nx < C and dist[ny][nx] == -1:
                if g[ny][nx] == '1':
                    return str(dist[y][x])
                dist[ny][nx] = dist[y][x] + 1
                q.append((ny, nx))
    return '-1'


def gen_two_islands(R, C):
    while True:
        g = [['0'] * C for _ in range(R)]
        for _ in range(2):
            r, c = random.randint(0, R - 1), random.randint(0, C - 1)
            g[r][c] = '1'
            cells = [(r, c)]
            for _ in range(random.randint(0, R * C // 12)):
                y, x = random.choice(cells)
                dy, dx = random.choice(DIR4)
                if 0 <= y + dy < R and 0 <= x + dx < C:
                    g[y + dy][x + dx] = '1'
                    cells.append((y + dy, x + dx))
        rows = [''.join(row) for row in g]
        if len(islands_of(R, C, [list(x) for x in rows])) == 2:
            return grid_text(rows)


add('gb-c-shortest-bridge', 'Shortest bridge', T, 'multi-source-bfs', 1600, ['grid', 'bfs', 'multi-source', 'dfs'],
    '<p>The map has exactly two islands (land cells joined up, down, left, right). You may turn water cells into land. What is the fewest water cells to turn so that the two islands join into one?</p><p>Hint: flood one island, then run BFS from all its cells at once.</p>',
    GRID01.replace('1 ≤ R, C ≤ 500', '2 ≤ R·C, 1 ≤ R, C ≤ 300'), '<p>One integer.</p>', sol_bridge,
    [grid_text(['010', '000', '001']), grid_text(['11111', '10001', '10101', '10001', '11111'])],
    [grid_text(['101']), grid_text(['10', '01']), grid_text(['1', '0', '0', '1'])],
    lambda: gen_two_islands(random.randint(2, 25), random.randint(2, 25)),
    large=lambda: gen_two_islands(200, 200))


def sol_fire(s):
    R, C, g, _, _ = read_grid(s)
    INF = float('inf')
    fire = [[INF] * C for _ in range(R)]
    q = deque()
    for r in range(R):
        for c in range(C):
            if g[r][c] == 'F':
                fire[r][c] = 0
                q.append((r, c))
            elif g[r][c] == 'A':
                ar, ac = r, c
    while q:
        r, c = q.popleft()
        for dr, dc in DIR4:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and g[nr][nc] != '#' and fire[nr][nc] == INF:
                fire[nr][nc] = fire[r][c] + 1
                q.append((nr, nc))
    me = [[-1] * C for _ in range(R)]
    me[ar][ac] = 0
    q = deque([(ar, ac)])
    while q:
        r, c = q.popleft()
        if r in (0, R - 1) or c in (0, C - 1):
            return str(me[r][c] + 1)
        for dr, dc in DIR4:
            nr, nc = r + dr, c + dc
            if 0 <= nr < R and 0 <= nc < C and g[nr][nc] != '#' and me[nr][nc] == -1 and me[r][c] + 1 < fire[nr][nc]:
                me[nr][nc] = me[r][c] + 1
                q.append((nr, nc))
    return '-1'


def gen_fire(R, C, p_wall, k_fire):
    rows = [[('#' if random.random() < p_wall else '.') for _ in range(C)] for _ in range(R)]
    cells = [(r, c) for r in range(R) for c in range(C)]
    picks = random.sample(cells, min(len(cells), k_fire + 1))
    a = picks[0]
    rows[a[0]][a[1]] = 'A'
    for r, c in picks[1:]:
        rows[r][c] = 'F'
    return grid_text([''.join(r) for r in rows])


add('gb-c-fire-escape', 'Escape the fire', T, 'multi-source-bfs', 1900, ['grid', 'bfs', 'multi-source'],
    '<p>You are at <code>A</code> in a building plan with floor <code>.</code>, walls <code>#</code> and fires <code>F</code>. Every minute you move one cell (up, down, left, right), and at the same time every fire spreads to all floor cells beside it. You may enter a cell only if the fire reaches it <b>strictly later</b> than you do. You escape by stepping off the map from a border cell, which takes one more minute. Print the fewest minutes to escape, or -1.</p>',
    GRID_SPEC + '<p>Characters are <code>. # A F</code>; exactly one A; any number of F. 1 ≤ R, C ≤ 300.</p>', '<p>One integer.</p>', sol_fire,
    [grid_text(['#####', '#A..#', '#.#.F', '#...#', '##.##']), grid_text(['###', '#A#', '#F#'])],
    [grid_text(['A']), grid_text(['F.A']), grid_text(['...', '.A.', '...']), grid_text(['#.#', 'FA#', '###'])],
    lambda: gen_fire(random.randint(1, 25), random.randint(1, 25), random.random() * 0.3, random.randint(0, 4)),
    large=lambda: gen_fire(250, 250, 0.2, 3))
