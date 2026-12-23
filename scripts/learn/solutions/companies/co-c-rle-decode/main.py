t = input().strip()
out, i = [], 0
while i < len(t):
    ch, j = t[i], i + 1
    while j < len(t) and t[j].isdigit():   # all the digits
        j += 1
    out.append(ch * int(t[i + 1:j]))
    i = j
print(''.join(out))
