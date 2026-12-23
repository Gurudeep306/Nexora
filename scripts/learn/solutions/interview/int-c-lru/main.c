#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* A doubly linked list in order of use plus an open-addressing hash table from key to node. */
#define HSIZE (1 << 18)
typedef struct { long long key, val; int prev, next; } Node;
static Node nodes[100005];
static int slot[HSIZE];        /* node index + 1, 0 = empty, -1 = deleted */
static int head = -1, tail = -1, freeTop = 0, size = 0;

static unsigned hashOf(long long k) { return (unsigned)((unsigned long long)k * 11400714819323198485ull >> 46) & (HSIZE - 1); }
static int find(long long k) {             /* slot holding k, or -1 */
    for (unsigned h = hashOf(k); slot[h]; h = (h + 1) & (HSIZE - 1))
        if (slot[h] > 0 && nodes[slot[h] - 1].key == k) return h;
    return -1;
}
static void insertSlot(long long k, int idx) {
    unsigned h = hashOf(k);
    while (slot[h] > 0) h = (h + 1) & (HSIZE - 1);
    slot[h] = idx + 1;
}
static void unlink(int i) {
    if (nodes[i].prev >= 0) nodes[nodes[i].prev].next = nodes[i].next; else head = nodes[i].next;
    if (nodes[i].next >= 0) nodes[nodes[i].next].prev = nodes[i].prev; else tail = nodes[i].prev;
}
static void append(int i) {                /* most recently used goes last */
    nodes[i].prev = tail; nodes[i].next = -1;
    if (tail >= 0) nodes[tail].next = i; else head = i;
    tail = i;
}

int main(void) {
    int cap, q;
    if (scanf("%d %d", &cap, &q) != 2) return 0;
    static int freeList[100005];
    char op[8];
    while (q--) {
        long long k; scanf("%7s %lld", op, &k);
        int h = find(k);
        if (op[0] == 'g') {
            if (h < 0) { printf("-1\n"); continue; }
            int i = slot[h] - 1;
            unlink(i); append(i);                   /* a get counts as a use */
            printf("%lld\n", nodes[i].val);
        } else {
            long long v; scanf("%lld", &v);
            if (h >= 0) { int i = slot[h] - 1; nodes[i].val = v; unlink(i); append(i); continue; }
            int i = freeTop > 0 ? freeList[--freeTop] : size;
            nodes[i].key = k; nodes[i].val = v;
            append(i); insertSlot(k, i); size++;
            if (size > cap) {                       /* forget the least recently used */
                int old = head;
                slot[find(nodes[old].key)] = -1;
                unlink(old);
                freeList[freeTop++] = old;
                size--;
            }
        }
    }
    return 0;
}
