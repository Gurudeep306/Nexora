n = int(input())
rows = [" " * (n - i) + "*" * (2 * i - 1) for i in range(1, n + 1)]
print("\n".join(rows + rows[-2::-1]))
