import sys

lines = sys.stdin.read().split('\n')
q = int(lines[0])
mins, out = [], []                 # mins[i] = min of the bottom i+1 values
for line in lines[1:1 + q]:
    p = line.split()
    if p[0] == 'push':
        x = int(p[1])
        mins.append(x if not mins or x < mins[-1] else mins[-1])
    elif p[0] == 'pop':
        mins.pop()
    else:
        out.append(mins[-1])       # the minimum stored with the top
print('\n'.join(map(str, out)))
