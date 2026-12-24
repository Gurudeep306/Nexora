#include <stdio.h>

/* Four min-heaps: lo (the smaller half, negated), hi, and for each a heap of its pending
   deletions. When a heap's top equals the top of its deletion heap, that copy is dead. */
typedef struct { long long v[200005]; int n; } Heap;
static Heap lo, hi, loDel, hiDel;
static int nlo = 0, nhi = 0;                     /* live sizes */
static long long a[200005];

static void push(Heap *h, long long x) {
    int i = h->n++;
    h->v[i] = x;
    while (i > 0 && h->v[(i - 1) / 2] > h->v[i]) {
        int p = (i - 1) / 2;
        long long t = h->v[i]; h->v[i] = h->v[p]; h->v[p] = t;
        i = p;
    }
}

static long long pop(Heap *h) {
    long long top = h->v[0];
    h->v[0] = h->v[--h->n];
    for (int i = 0;;) {
        int c = 2 * i + 1;
        if (c >= h->n) break;
        if (c + 1 < h->n && h->v[c + 1] < h->v[c]) c++;
        if (h->v[i] <= h->v[c]) break;
        long long t = h->v[i]; h->v[i] = h->v[c]; h->v[c] = t;
        i = c;
    }
    return top;
}

static void prune(Heap *h, Heap *del) {
    while (h->n && del->n && h->v[0] == del->v[0]) { pop(h); pop(del); }
}

static void add(long long x) {
    if (lo.n == 0 || x <= -lo.v[0]) { push(&lo, -x); nlo++; } else { push(&hi, x); nhi++; }
}

static void remove_val(long long x) {
    if (lo.n && x <= -lo.v[0]) { push(&loDel, -x); nlo--; prune(&lo, &loDel); }
    else { push(&hiDel, x); nhi--; prune(&hi, &hiDel); }
}

static void balance(void) {
    while (nlo > nhi + 1) { push(&hi, -pop(&lo)); nlo--; nhi++; prune(&lo, &loDel); }
    while (nlo < nhi) { push(&lo, -pop(&hi)); nhi--; nlo++; prune(&hi, &hiDel); }
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = 0; i < k; i++) { add(a[i]); balance(); }
    printf("%lld", -lo.v[0]);
    for (int i = k; i < n; i++) {
        add(a[i]);
        remove_val(a[i - k]);
        balance();
        printf(" %lld", -lo.v[0]);
    }
    printf("\n");
    return 0;
}
