#include <stdio.h>
#include <stdlib.h>

/* Two min-heaps in arrays; the lower half stores negated values, so it acts as a max-heap. */
typedef struct { long long *a; int n; } Heap;

static void push(Heap *h, long long x) {
    int i = h->n++;
    h->a[i] = x;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h->a[p] <= h->a[i]) break;
        long long t = h->a[p]; h->a[p] = h->a[i]; h->a[i] = t; i = p;
    }
}
static long long pop(Heap *h) {
    long long top = h->a[0];
    h->a[0] = h->a[--h->n];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, b = i;
        if (l < h->n && h->a[l] < h->a[b]) b = l;
        if (r < h->n && h->a[r] < h->a[b]) b = r;
        if (b == i) break;
        long long t = h->a[b]; h->a[b] = h->a[i]; h->a[i] = t; i = b;
    }
    return top;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    Heap lo = {malloc(sizeof(long long) * (n + 1)), 0};   /* lower half, negated: a max-heap */
    Heap hi = {malloc(sizeof(long long) * (n + 1)), 0};   /* upper half: a min-heap */
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        if (lo.n == 0 || x <= -lo.a[0]) push(&lo, -x); else push(&hi, x);
        if (lo.n > hi.n + 1) push(&hi, -pop(&lo));        /* keep |lo| = |hi| or |hi| + 1 */
        else if (hi.n > lo.n) push(&lo, -pop(&hi));
        printf(i ? " %lld" : "%lld", -lo.a[0]);           /* the lower median */
    }
    printf("\n");
    free(lo.a); free(hi.a);
    return 0;
}
