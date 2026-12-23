import sys
from functools import cmp_to_key


def main():
    v = sys.stdin.read().split()
    n = int(v[0])
    ws = v[1:1 + n]
    ws.sort(key=cmp_to_key(lambda x, y: -1 if x + y > y + x else (1 if x + y < y + x else 0)))
    r = ''.join(ws)
    print('0' if r[0] == '0' else r)


main()
