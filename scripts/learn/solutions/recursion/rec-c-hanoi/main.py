out = []


def hanoi(n, src, via, dst):
    if n == 0:
        return
    hanoi(n - 1, src, dst, via)     # clear the way
    out.append(f'{src} {dst}')
    hanoi(n - 1, via, src, dst)     # bring them back on top


n = int(input())
hanoi(n, 'A', 'B', 'C')
print(2 ** n - 1)
print('\n'.join(out))
