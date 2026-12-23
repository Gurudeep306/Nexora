import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    a = v[1:1 + n]
    jumps = end = far = 0
    for i in range(n - 1):
        far = max(far, i + a[i])
        if i == end:                # this window is used up
            if far <= i:
                print(-1)
                return
            jumps += 1
            end = far
    print(jumps)

main()
