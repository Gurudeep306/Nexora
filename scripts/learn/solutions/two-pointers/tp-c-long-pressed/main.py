import sys


def main():
    name, typed = sys.stdin.read().split()[:2]
    i = 0
    for j, c in enumerate(typed):
        if i < len(name) and name[i] == c:
            i += 1
        elif j > 0 and c == typed[j - 1]:
            continue
        else:
            print('NO')
            return
    print('YES' if i == len(name) else 'NO')


main()
