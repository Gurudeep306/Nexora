def main():
    n, k = map(int, input().split())
    kids = list(range(1, n + 1))
    p = 0                                  # index of the front of the queue
    order = []
    while len(kids) > 1:
        p = (p + k - 1) % len(kids)        # k-1 passes move the front k-1 places
        order.append(kids.pop(p))          # the next child is now at p
        if p == len(kids):
            p = 0
    print(' '.join(map(str, order)))
    print(kids[0])


main()
