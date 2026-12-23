import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    best = int(data[1])               # the first card
    for i in range(2, n + 1):
        x = int(data[i])
        if x > best:                  # keep the taller one
            best = x
    print(best)

main()
