import sys

def largest(a):
    st, best, n = [], 0, len(a)
    for i in range(n + 1):
        h = a[i] if i < n else 0
        while st and a[st[-1]] >= h:
            height = a[st.pop()]
            width = i - st[-1] - 1 if st else i
            if height * width > best:
                best = height * width
        st.append(i)
    return best

def main():
    data = sys.stdin.read().split()
    r, c = int(data[0]), int(data[1])
    h = [0] * c
    best = 0
    for i in range(r):
        row = data[2 + i]
        h = [h[j] + 1 if row[j] == '1' else 0 for j in range(c)]   # ones standing above row i
        best = max(best, largest(h))
    print(best)

main()
