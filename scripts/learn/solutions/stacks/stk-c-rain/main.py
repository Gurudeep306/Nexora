import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    a = list(map(int, v[1:1 + n]))
    st, water = [], 0            # bars with falling heights
    for i, x in enumerate(a):
        while st and a[st[-1]] < x:
            floor = a[st.pop()]
            if not st:
                break            # no left wall: nothing is held
            left = st[-1]
            water += (min(a[left], x) - floor) * (i - left - 1)
        st.append(i)
    print(water)

main()
