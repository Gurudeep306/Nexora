import sys

def main():
    lines = sys.stdin.read().split('\n')
    n, m = map(int, lines[0].split())
    res = [0] * n
    st, prev = [], 0            # call stack; first time unit not yet charged
    for line in lines[1:1 + m]:
        fid, kind, t = line.split()
        fid, t = int(fid), int(t)
        if kind == 'start':
            if st:
                res[st[-1]] += t - prev     # pause the caller
            st.append(fid)
            prev = t
        else:
            res[st.pop()] += t - prev + 1   # the end is at the END of unit t
            prev = t + 1
    print(' '.join(map(str, res)))

main()
