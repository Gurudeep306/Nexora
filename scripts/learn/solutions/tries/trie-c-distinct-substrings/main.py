import sys

def main():
    s = sys.stdin.read().split()[0]
    n = len(s)
    nxt = {}                                    # (node, letter) -> child; node 0 is the root
    size = 1
    for i in range(n):                          # insert the suffix s[i:]
        cur = 0
        for j in range(i, n):
            key = cur * 26 + ord(s[j]) - 97
            child = nxt.get(key)
            if child is None:                   # a new substring s[i..j]
                child = nxt[key] = size
                size += 1
            cur = child
    print(size - 1)

main()
