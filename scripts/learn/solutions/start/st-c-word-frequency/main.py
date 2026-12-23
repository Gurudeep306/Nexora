import sys

def main():
    data = sys.stdin.read().split()
    n = int(data[0])
    count = {}
    for w in data[1:1 + n]:
        count[w] = count.get(w, 0) + 1
    print("\n".join(f"{w} {count[w]}" for w in sorted(count)))

main()
