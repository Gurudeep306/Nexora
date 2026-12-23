import sys


def happy(x):
    seen = set()
    while x != 1 and x not in seen:
        seen.add(x)
        x = sum(int(d) ** 2 for d in str(x))
    return x == 1


def main():
    data = sys.stdin.read().split()
    q = int(data[0])
    print('\n'.join('HAPPY' if happy(int(x)) else 'SAD' for x in data[1:1 + q]))


main()
