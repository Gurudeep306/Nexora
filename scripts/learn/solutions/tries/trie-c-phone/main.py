import sys

def main():
    nums = sys.stdin.read().split()[1:]
    root = {}
    for s in nums:
        cur, made = root, False
        for ch in s:
            made = ch not in cur
            cur = cur.setdefault(ch, {})
            if '$' in cur:                      # an earlier number is a prefix of this one
                print('NO')
                return
        if not made:                            # a prefix of (or equal to) an earlier number
            print('NO')
            return
        cur['$'] = True
    print('YES')

main()
