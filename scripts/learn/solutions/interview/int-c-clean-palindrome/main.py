import sys


def main():
    s = sys.stdin.readline().rstrip('\r\n')
    i, j = 0, len(s) - 1
    while i < j:
        if not s[i].isalnum():  # skip what does not count
            i += 1
        elif not s[j].isalnum():
            j -= 1
        elif s[i].lower() != s[j].lower():
            print("NO")
            return
        else:
            i += 1
            j -= 1
    print("YES")


main()
