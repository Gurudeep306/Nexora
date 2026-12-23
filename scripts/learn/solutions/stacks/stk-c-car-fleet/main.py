import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, target = v[0], v[1]
    cars = sorted(zip(v[2:2 + n], v[2 + n:2 + 2 * n]), reverse=True)   # nearest first
    st = []                       # fleet times as (distance, speed)
    for p, s in cars:
        d = target - p
        if not st or d * st[-1][1] > st[-1][0] * s:   # needs more time: a new fleet
            st.append((d, s))
    print(len(st))

main()
