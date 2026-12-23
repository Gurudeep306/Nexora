import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    res = [-1] * n
    st = []
    for k in range(2 * n):       # two laps around the circle
        i = k % n
        while st and a[st[-1]] < a[i]:
            res[st.pop()] = a[i]
        if k < n:
            st.append(i)
    print(' '.join(map(str, res)))

main()
