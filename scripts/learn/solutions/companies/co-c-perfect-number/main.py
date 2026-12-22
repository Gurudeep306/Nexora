n = int(input())
if n < 2:
    print('NO')
else:
    s, d = 1, 2                          # 1 divides every n > 1
    while d * d <= n:
        if n % d == 0:
            s += d
            if d != n // d:
                s += n // d              # the pair d, n/d
        d += 1
    print('YES' if s == n else 'NO')
