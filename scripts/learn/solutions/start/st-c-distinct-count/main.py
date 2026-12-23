import sys

def main():
    data = sys.stdin.buffer.read().split()
    n = int(data[0])
    print(len(set(data[1:1 + n])))   # the tokens are canonical integers, so text equality is value equality

main()
