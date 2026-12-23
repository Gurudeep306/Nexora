def main():
    c, a, b, n = map(int, open(0).read().split())
    resizes = moves = 0
    while True:
        s = c * a // b + 1          # first size that breaks size / c <= a / b
        if s > n:
            break
        resizes += 1
        moves += s
        c *= 2
    print(resizes, c, moves)


main()
