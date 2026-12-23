import sys

def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    out = []
    for i in range(n):
        out.append(str(sum(map(int, data[2 + i * m: 2 + (i + 1) * m]))))
    print("\n".join(out))

main()
