#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static long long *val;
static char *dead;
static int *heap, hn = 0;

static int better(int x, int y) { return val[x] != val[y] ? val[x] > val[y] : x > y; }

static void hpush(int k) {
    int i = hn++;
    heap[i] = k;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (!better(heap[i], heap[p])) break;
        int t = heap[i]; heap[i] = heap[p]; heap[p] = t;
        i = p;
    }
}

static int hpop(void) {
    int top = heap[0];
    heap[0] = heap[--hn];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, b = i;
        if (l < hn && better(heap[l], heap[b])) b = l;
        if (r < hn && better(heap[r], heap[b])) b = r;
        if (b == i) break;
        int t = heap[i]; heap[i] = heap[b]; heap[b] = t;
        i = b;
    }
    return top;
}

int main(void) {
    int q;
    scanf("%d", &q);
    val = malloc(sizeof(long long) * q);
    dead = calloc(q, 1);
    heap = malloc(sizeof(int) * q);
    int *st = malloc(sizeof(int) * q), top = 0, id = 0, size = 0;
    char op[10];
    for (int i = 0; i < q; i++) {
        scanf("%9s", op);
        if (strcmp(op, "push") == 0) {
            scanf("%lld", &val[id]);
            st[top++] = id;
            hpush(id);
            id++; size++;
            continue;
        }
        if (size == 0) { puts("EMPTY"); continue; }
        while (dead[st[top - 1]]) top--;          /* lazy deletion */
        while (dead[heap[0]]) hpop();
        if (strcmp(op, "top") == 0) printf("%lld\n", val[st[top - 1]]);
        else if (strcmp(op, "peekMax") == 0) printf("%lld\n", val[heap[0]]);
        else if (strcmp(op, "pop") == 0) { int k = st[--top]; dead[k] = 1; size--; printf("%lld\n", val[k]); }
        else { int k = hpop(); dead[k] = 1; size--; printf("%lld\n", val[k]); }
    }
    return 0;
}
