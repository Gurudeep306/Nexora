import sys

s = sys.stdin.readline().strip()
open_, add = 0, 0          # open_ is the height of the stack of '('
for c in s:
    if c == '(':
        open_ += 1
    elif open_:
        open_ -= 1
    else:
        add += 1
print(open_ + add)
