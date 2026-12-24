import sys

def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    root = {}
    for w in data[1:1 + n]:
        cur = root
        for ch in reversed(w):                  # insert reversed
            cur = cur.setdefault(ch, {})
        cur['$'] = True
    s = data[1 + n]
    out = []
    for i in range(len(s)):
        hit, cur = '0', root
        for j in range(i, -1, -1):              # walk back from the newest letter
            cur = cur.get(s[j])
            if cur is None:
                break
            if '$' in cur:
                hit = '1'
                break
        out.append(hit)
    print(''.join(out))

main()
