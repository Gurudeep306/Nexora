import sys

def main():
    words = sys.stdin.read().split()[1:]
    root = {}
    count = 0
    for w in words:
        cur = root
        for ch in w:
            if ch not in cur:                   # a new prefix: make its node
                cur[ch] = {}
                count += 1
            cur = cur[ch]
    print(count)

main()
