s = input().strip()
depth = total = 0
i, n = 0, len(s)
while i < n:
    c = s[i]
    if c == '[':
        depth += 1                 # a call would start here
        i += 1
    elif c == ']':
        depth -= 1                 # ...and return here
        i += 1
    elif c == '-' or c.isdigit():
        j = i + 1
        while j < n and s[j].isdigit():
            j += 1
        total += int(s[i:j]) * depth
        i = j
    else:
        i += 1                     # commas
print(total)
