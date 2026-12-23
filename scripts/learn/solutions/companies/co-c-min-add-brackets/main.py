s = input().strip()
open_ = add = 0
for ch in s:
    if ch == '(':
        open_ += 1
    elif open_:
        open_ -= 1                 # closes the nearest open bracket
    else:
        add += 1                   # nothing to close: insert a '(' for it
print(add + open_)                 # each still-open bracket needs a ')'
