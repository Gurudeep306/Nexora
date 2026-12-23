import sys


def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    P = [0]
    for x in data[1:1 + n]:
        P.append(P[-1] + int(x))
    total = P[n]
    if total % 3:
        print(0)
        return
    t = total // 3
    firsts = ways = 0
    for j in range(2, n):
        if P[j - 1] == t:
            firsts += 1
        if P[j] == 2 * t:
            ways += firsts
    print(ways)


main()
