#include <stdio.h>
#include <string.h>

static char names[200005][12];

/* A binary min-heap of E: before(x, y) says x comes out first. */
typedef struct { long long a, b; } E;

/* a = priority, b = index of the name: highest priority first, then the first name */
static int before(E x, E y) {
    if (x.a != y.a) return x.a > y.a;
    return strcmp(names[x.b], names[y.b]) < 0;
}

static E heap[200005];
static int hn = 0;

static void hpush(E x) {
    int i = hn++;
    heap[i] = x;
    while (i > 0 && before(heap[i], heap[(i - 1) / 2])) {
        int p = (i - 1) / 2;
        E t = heap[i]; heap[i] = heap[p]; heap[p] = t;
        i = p;
    }
}

static E hpop(void) {
    E top = heap[0];
    heap[0] = heap[--hn];
    for (int i = 0;;) {
        int c = 2 * i + 1;
        if (c >= hn) break;
        if (c + 1 < hn && before(heap[c + 1], heap[c])) c++;
        if (!before(heap[c], heap[i])) break;
        E t = heap[i]; heap[i] = heap[c]; heap[c] = t;
        i = c;
    }
    return top;
}

int main(void) {
    int q, cnt = 0;
    char op[8];
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        scanf("%7s", op);
        if (strcmp(op, "add") == 0) {
            long long p;
            scanf("%11s %lld", names[cnt], &p);
            hpush((E){p, cnt});
            cnt++;
        } else if (hn == 0) printf("EMPTY\n");
        else printf("%s\n", names[hpop().b]);
    }
    return 0;
}
