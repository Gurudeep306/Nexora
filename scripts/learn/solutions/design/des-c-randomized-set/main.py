import sys


def main():
    t = sys.stdin.read().split()
    q = int(t[0])
    arr, pos = [], {}                 # pos: element -> its index in arr
    out = []
    for j in range(q):
        op, x = t[1 + 2 * j], int(t[2 + 2 * j])
        if op == 'insert':
            if x in pos:
                out.append('false')
            else:
                pos[x] = len(arr)
                arr.append(x)
                out.append('true')
        elif op == 'remove':
            if x not in pos:
                out.append('false')
            else:
                i, last = pos[x], arr[-1]
                arr[i] = last         # fill the hole with the last element
                pos[last] = i
                arr.pop()
                del pos[x]
                out.append('true')
        else:
            out.append(str(arr[x]) if x < len(arr) else '-1')
    print('\n'.join(out))


main()
