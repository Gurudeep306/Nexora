import sys

def main():
    v = sys.stdin.buffer.read().split()
    n = int(v[0])
    five = ten = 0
    for x in map(int, v[1:1 + n]):
        if x == 5:
            five += 1
        elif x == 10:
            if not five:
                print("NO"); return
            five -= 1; ten += 1
        else:                       # a 20: prefer 10 + 5
            if ten and five:
                ten -= 1; five -= 1
            elif five >= 3:
                five -= 3
            else:
                print("NO"); return
    print("YES")

main()
