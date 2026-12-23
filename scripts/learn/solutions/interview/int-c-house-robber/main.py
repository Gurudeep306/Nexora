import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    take = skip = 0                       # best with this stall run / skipped
    for x in v[1:1 + n]:
        take, skip = skip + int(x), max(take, skip)   # running it: the previous was skipped
    print(max(take, skip))


main()
