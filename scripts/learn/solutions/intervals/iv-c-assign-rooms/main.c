#include <stdio.h>
#include <stdlib.h>

/* A binary min-heap of long long keys. */
typedef struct { long long *a; int n; } Heap;

static void hpush(Heap *h, long long x) {
    int i = h->n++;
    h->a[i] = x;
    while (i > 0 && h->a[(i - 1) / 2] > h->a[i]) {
        long long t = h->a[i]; h->a[i] = h->a[(i - 1) / 2]; h->a[(i - 1) / 2] = t;
        i = (i - 1) / 2;
    }
}

static long long hpop(Heap *h) {
    long long top = h->a[0];
    h->a[0] = h->a[--h->n];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < h->n && h->a[l] < h->a[m]) m = l;
        if (r < h->n && h->a[r] < h->a[m]) m = r;
        if (m == i) break;
        long long t = h->a[i]; h->a[i] = h->a[m]; h->a[m] = t;
        i = m;
    }
    return top;
}

static long long *S, *E;

int by_start(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    if (S[x] != S[y]) return (S[x] > S[y]) - (S[x] < S[y]);
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    S = malloc(sizeof(long long) * n);
    E = malloc(sizeof(long long) * n);
    int *order = malloc(sizeof(int) * n), *room = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) { scanf("%lld %lld", &S[i], &E[i]); order[i] = i; }
    qsort(order, n, sizeof(int), by_start);
    Heap busy = { malloc(sizeof(long long) * n), 0 };   /* end << 20 | room */
    Heap fr = { malloc(sizeof(long long) * n), 0 };     /* room numbers */
    int count = 0;
    for (int k = 0; k < n; k++) {
        int i = order[k];
        while (busy.n && (busy.a[0] >> 20) <= S[i]) hpush(&fr, hpop(&busy) & ((1 << 20) - 1));
        int r = fr.n ? (int)hpop(&fr) : ++count;
        room[i] = r;
        hpush(&busy, E[i] << 20 | r);
    }
    printf("%d\n", count);
    for (int i = 0; i < n; i++) printf("%d%c", room[i], i + 1 < n ? ' ' : '\n');
    return 0;
}
