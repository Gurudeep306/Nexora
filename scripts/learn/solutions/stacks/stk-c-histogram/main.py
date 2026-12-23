import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    st, best = [], 0             # indices, heights increasing
    for i in range(n + 1):
        h = a[i] if i < n else 0     # a 0 bar at the end flushes the stack
        while st and a[st[-1]] >= h:
            height = a[st.pop()]
            width = i - st[-1] - 1 if st else i
            best = max(best, height * width)
        st.append(i)
    print(best)

main()
