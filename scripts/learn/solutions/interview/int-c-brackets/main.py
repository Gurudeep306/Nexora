import sys


def main():
    s = sys.stdin.readline().strip()
    want = {')': '(', ']': '[', '}': '{'}
    st = []  # openers still waiting for their partner
    for c in s:
        if c in '([{':
            st.append(c)
        elif not st or st.pop() != want[c]:
            print("NO")
            return
    print("NO" if st else "YES")


main()
