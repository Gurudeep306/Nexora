import sys

def main():
    data = sys.stdin.buffer.read().split()
    q = int(data[0])
    out = []
    for i in range(1, q + 1):
        n = int(data[i])
        out.append(str(n * (n + 1) // 2))
    print("\n".join(out))

main()
