import sys

def main():
    words = sys.stdin.read().split()[1:]
    root = {}
    for w in words:
        cur = root
        for ch in w:
            cur = cur.setdefault(ch, {})
        cur['$'] = True
    ans, cur = [], root
    while len(cur) == 1 and '$' not in cur:     # one child and no word stops here
        ch = next(iter(cur))
        ans.append(ch)
        cur = cur[ch]
    print(''.join(ans) or '-')

main()
