from collections import deque
q = deque()
q.append(4)
q.append(5)
q.append(6)
f = q.popleft()
print(f, len(q))
