import sys


def main():
    s = sys.stdin.read().split()[0]
    stack, cur, num = [], [], 0       # stack of (text paused at this level, repeat count)
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == '[':
            stack.append((cur, num))  # pause
            cur, num = [], 0
        elif ch == ']':
            prev, k = stack.pop()
            prev.append(''.join(cur) * k)   # resume with k copies
            cur = prev
        else:
            cur.append(ch)
    print(''.join(cur))


main()
