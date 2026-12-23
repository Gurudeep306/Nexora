import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    print(sum(1 for t in data[1:1 + n] if int(t) % 2 == 0))

main()
