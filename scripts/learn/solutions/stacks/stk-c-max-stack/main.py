import sys
import heapq

def main():
    lines = sys.stdin.read().split('\n')
    q = int(lines[0])
    st, heap, dead, out = [], [], set(), []
    uid = size = 0
    for line in lines[1:1 + q]:
        p = line.split()
        if p[0] == 'push':
            x = int(p[1])
            st.append((x, uid))
            heapq.heappush(heap, (-x, -uid, uid))   # largest value, then nearest the top
            uid += 1
            size += 1
            continue
        if size == 0:
            out.append('EMPTY')
            continue
        while st[-1][1] in dead:                    # lazy deletion: skip dead ids
            st.pop()
        while heap[0][2] in dead:
            heapq.heappop(heap)
        if p[0] == 'top':
            out.append(str(st[-1][0]))
        elif p[0] == 'peekMax':
            out.append(str(-heap[0][0]))
        elif p[0] == 'pop':
            x, u = st.pop()
            dead.add(u)
            size -= 1
            out.append(str(x))
        else:
            nx, _, u = heapq.heappop(heap)
            dead.add(u)
            size -= 1
            out.append(str(-nx))
    print('\n'.join(out))

main()
