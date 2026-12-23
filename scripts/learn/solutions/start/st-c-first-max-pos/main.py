import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    best, pos = int(data[1]), 1
    for i in range(2, n + 1):
        x = int(data[i])
        if x > best:                  # strictly larger: ties keep the first
            best, pos = x, i
    print(pos)

main()
