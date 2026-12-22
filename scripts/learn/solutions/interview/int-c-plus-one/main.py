import sys


def main():
    d = list(sys.stdin.readline().strip())
    i = len(d) - 1
    while i >= 0 and d[i] == '9':  # 9 + 1 = 0, carry left
        d[i] = '0'
        i -= 1
    if i < 0:
        print('1' + ''.join(d))  # all nines: one more digit
    else:
        d[i] = chr(ord(d[i]) + 1)
        print(''.join(d))


main()
