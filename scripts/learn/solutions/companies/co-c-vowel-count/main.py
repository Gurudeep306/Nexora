line = input()
v = sum(1 for ch in line if ch.lower() in 'aeiou')
c = sum(1 for ch in line if ch.isalpha() and ch.lower() not in 'aeiou')   # letters only
print(v, c)
