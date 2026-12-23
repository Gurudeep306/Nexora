def armstrong(n):
    t = str(n)
    k = len(t)
    return n == sum(int(d) ** k for d in t)


a, b = map(int, input().split())
found = [x for x in range(a, b + 1) if armstrong(x)]
print(' '.join(map(str, found)) if found else -1)
