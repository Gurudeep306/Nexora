import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, k = int(data[0]), int(data[1])
    seen = {}
    count = 0
    for i in range(2, 2 + n):
        x = int(data[i])
        count += seen.get(k - x, 0)      # partners seen before x
        seen[x] = seen.get(x, 0) + 1     # add x only after counting
    print(count)

main()
