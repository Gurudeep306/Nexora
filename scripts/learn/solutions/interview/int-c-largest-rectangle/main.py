import sys


def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    h = list(map(int, v[1:1 + n])) + [0]   # a sentinel that pops everything
    st, best = [], 0                        # (start, height), heights rising
    for i, x in enumerate(h):
        start = i
        while st and st[-1][1] >= x:
            j, y = st.pop()
            best = max(best, y * (i - j))   # widest rectangle of height y
            start = j                       # the new bar reaches back this far
        st.append((start, x))
    print(best)


main()
