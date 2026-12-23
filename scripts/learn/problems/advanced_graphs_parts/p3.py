# Lessons: matching.

# ───────────────────────── Bipartite matching ─────────────────────────

PAIR_SPEC = ('<p>The first line has <code>L R m</code>: the sizes of the two sides and the number of pairs. '
             'Each of the next m lines has <code>a b</code>: left a and right b may be paired (1 ≤ a ≤ L, 1 ≤ b ≤ R). '
             'No pair is listed twice.</p>')
PAIR_LIMITS = '1 ≤ L, R ≤ 300, 0 ≤ m ≤ 5000'


def match_ref(nl, nr, pairs):
    """Maximum matching size by max flow (1-based pairs)."""
    f = Flow(nl + nr + 2)
    s, t = nl + nr, nl + nr + 1
    for a in range(nl):
        f.add(s, a, 1)
    for b in range(nr):
        f.add(nl + b, t, 1)
    for a, b in pairs:
        f.add(a - 1, nl + b - 1, 1)
    return f.maxflow(s, t)


def read_pairs(s):
    t = s.split()
    nl, nr, m = int(t[0]), int(t[1]), int(t[2])
    return nl, nr, [(int(t[3 + 2 * i]), int(t[4 + 2 * i])) for i in range(m)]


def pairs_text(nl, nr, pairs):
    return f'{nl} {nr} {len(pairs)}\n' + ''.join(f'{a} {b}\n' for a, b in pairs)


def rand_pairs(nl, nr, m):
    m = min(m, nl * nr)
    seen = set()
    while len(seen) < m:
        seen.add((random.randint(1, nl), random.randint(1, nr)))
    out = list(seen)
    random.shuffle(out)
    return out


def hard_pairs(n):
    """Left i likes right i and i+1: greedy picks force long moving chains."""
    out = [(i, i) for i in range(1, n + 1)] + [(i, i + 1) for i in range(1, n)]
    random.shuffle(out)
    return out


def gen_pairs(hi=40):
    nl, nr = random.randint(1, hi), random.randint(1, hi)
    return pairs_text(nl, nr, rand_pairs(nl, nr, random.randint(0, 2 * (nl + nr))))


KUHN_PAIRS = [(1, 1), (1, 2), (2, 1), (3, 2), (3, 3), (4, 3), (4, 4)]
COVER_PAIRS = [(1, 1), (1, 2), (2, 1), (3, 1), (3, 3), (4, 3)]


def sol_matching(s):
    nl, nr, p = read_pairs(s)
    return str(match_ref(nl, nr, p))


add('ag-c-matching', 'Mentors for everyone', T, 'matching', 1400, ['bipartite matching', 'kuhn', 'augmenting path'],
    '<p>L students and R mentors signed up. Each pair below is a student and a mentor who are happy to work together. Each mentor takes at most one student and each student at most one mentor. What is the largest number of student–mentor pairs you can make at the same time?</p>',
    PAIR_SPEC + f'<p>{PAIR_LIMITS}.</p>',
    '<p>One integer: the size of a maximum matching.</p>', sol_matching,
    [pairs_text(4, 4, KUHN_PAIRS), pairs_text(3, 2, [(1, 1), (2, 1), (3, 1)])],
    [pairs_text(1, 1, []), pairs_text(1, 1, [(1, 1)]), pairs_text(5, 6, hard_pairs(5))],
    gen_pairs, large=lambda: pairs_text(300, 300, hard_pairs(300)[:400] + rand_pairs(300, 300, 4000)), viz='ag-kuhn')


def sol_perfect(s):
    n, _, p = read_pairs(s)
    return 'YES' if match_ref(n, n, p) == n else 'NO'


def gen_perfect():
    n = random.randint(1, 40)
    perm = list(range(1, n + 1))
    random.shuffle(perm)
    p = set(rand_pairs(n, n, random.randint(0, 2 * n)))
    if random.random() < 0.5:
        p |= {(i + 1, perm[i]) for i in range(n)}
    elif n > 1 and random.random() < 0.5:
        # every worker has a job, but two workers share their only option
        p = {(a, b) for a, b in p if a > 2} | {(1, perm[0]), (2, perm[0])} | {(i + 1, perm[i]) for i in range(2, n)}
    return pairs_text(n, n, sorted(p))


add('ag-c-perfect', 'A job for every worker', T, 'matching', 1300, ['bipartite matching', 'perfect matching'],
    '<p>n workers and n jobs. Each pair below is a worker who can do a job. Can every worker get a different job (so every job is taken)?</p>',
    PAIR_SPEC.replace('<code>L R m</code>: the sizes of the two sides and', '<code>n n m</code>: the number of workers, the number of jobs and').replace('the number of pairs. ', 'the number of pairs (L = R = n). ') + '<p>1 ≤ n ≤ 300, 0 ≤ m ≤ 5000.</p>',
    '<p>YES or NO.</p>', sol_perfect,
    [pairs_text(3, 3, [(1, 1), (1, 2), (2, 1), (3, 3)]), pairs_text(3, 3, [(1, 1), (2, 1), (3, 2), (3, 3)])],
    [pairs_text(1, 1, []), pairs_text(1, 1, [(1, 1)]), pairs_text(4, 4, hard_pairs(4))],
    gen_perfect, large=lambda: pairs_text(300, 300, hard_pairs(300) + rand_pairs(300, 300, 3000)))


def sol_quiet(s):
    nl, nr, p = read_pairs(s)
    return str(nl + nr - match_ref(nl, nr, p))


add('ag-c-quiet-team', 'A team of strangers', T, 'matching', 1700, ['bipartite matching', 'independent set', 'konig'],
    '<p>A club has L first-years and R final-years. Each pair below is a first-year and a final-year who already know each other (nobody knows anyone in their own year). Pick the largest team in which no two members know each other.</p>',
    PAIR_SPEC + f'<p>{PAIR_LIMITS}.</p>',
    '<p>One integer: the size of the largest team.</p>', sol_quiet,
    [pairs_text(4, 3, COVER_PAIRS), pairs_text(2, 2, [(1, 1), (1, 2), (2, 1), (2, 2)])],
    [pairs_text(1, 1, []), pairs_text(1, 1, [(1, 1)]), pairs_text(3, 4, [(1, 1), (2, 1), (3, 1)])],
    gen_pairs, large=lambda: pairs_text(300, 300, rand_pairs(300, 300, 5000)), viz='ag-cover')


def read_cells(s):
    t = s.split()
    r, c, k = int(t[0]), int(t[1]), int(t[2])
    return r, c, [(int(t[3 + 2 * i]), int(t[4 + 2 * i])) for i in range(k)]


def cells_text(r, c, cells):
    return f'{r} {c} {len(cells)}\n' + ''.join(f'{a} {b}\n' for a, b in cells)


def sol_lines(s):
    r, c, cells = read_cells(s)
    return str(match_ref(r, c, cells))


add('ag-c-min-lines', 'Sweep the weeds', T, 'matching', 1600, ['bipartite matching', 'vertex cover', 'konig'],
    '<p>A field is a grid of R rows and C columns, and k of its squares have a weed. One pass of the mower clears a whole row or a whole column. What is the fewest number of passes that clears every weed?</p>',
    '<p>The first line has <code>R C k</code>. Each of the next k lines has <code>r c</code>: a weed in row r and column c (1 ≤ r ≤ R, 1 ≤ c ≤ C). No square is listed twice. 1 ≤ R, C ≤ 300, 0 ≤ k ≤ 5000.</p>',
    '<p>One integer.</p>', sol_lines,
    [cells_text(4, 3, COVER_PAIRS), cells_text(3, 3, [(1, 1), (2, 2), (3, 3), (1, 3)])],
    [cells_text(1, 1, []), cells_text(5, 5, [(3, c) for c in range(1, 6)]), cells_text(2, 2, [(1, 1), (1, 2), (2, 1), (2, 2)])],
    lambda: (lambda r, c: cells_text(r, c, rand_pairs(r, c, random.randint(0, r * c // 2 + 1))))(random.randint(1, 30), random.randint(1, 30)),
    large=lambda: cells_text(300, 300, rand_pairs(300, 300, 5000)), viz='ag-cover')


def read_board(s):
    t = s.split()
    n, m = int(t[0]), int(t[1])
    return n, m, t[2:2 + n]


def sol_board(s):
    n, m, g = read_board(s)
    pairs = []
    for r in range(n):
        for c in range(m):
            if g[r][c] == '.' and (r + c) % 2 == 0:
                for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    rr, cc = r + dr, c + dc
                    if 0 <= rr < n and 0 <= cc < m and g[rr][cc] == '.':
                        pairs.append((r * m + c + 1, rr * m + cc + 1))
    return str(match_ref(n * m, n * m, pairs))


def board_text(n, m, wall):
    rows = [''.join('#' if random.random() < wall else '.' for _ in range(m)) for _ in range(n)]
    return f'{n} {m}\n' + '\n'.join(rows) + '\n'


add('ag-c-domino-board', 'Dominoes on a broken board', T, 'matching', 1700, ['bipartite matching', 'grid', 'chessboard colouring'],
    '<p>A board has n rows and m columns; some squares are broken (<code>#</code>) and the rest are fine (<code>.</code>). A domino covers two fine squares that share a side. Dominoes may not overlap. What is the largest number of dominoes you can place?</p>',
    '<p>The first line has n and m. Then n lines of m characters, each <code>.</code> or <code>#</code>. 1 ≤ n, m ≤ 30.</p>',
    '<p>One integer.</p>', sol_board,
    ['3 3\n...\n.#.\n...\n', '2 3\n.#.\n...\n'],
    ['1 1\n.\n', '1 2\n..\n', '2 2\n##\n##\n', '3 3\n.#.\n#.#\n.#.\n'],
    lambda: board_text(random.randint(1, 12), random.randint(1, 12), random.choice((0.0, 0.15, 0.3, 0.5))),
    large=lambda: board_text(30, 30, 0.2))
