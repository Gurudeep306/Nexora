#include <stdio.h>
#include <stdlib.h>

/* Sort the n + 1 prefix XORs once; for each X[j] count the earlier X[i] = X[j] ^ k
   by walking positions in order and counting with a rank array. */
typedef struct { int v, pos; } Item;

static int cmp(const void *a, const void *b) {
    const Item *x = a, *y = b;
    if (x->v != y->v) return (x->v > y->v) - (x->v < y->v);
    return x->pos - y->pos;
}

static int *U, m;

static int rank_of(int v) {
    int lo = 0, hi = m - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (U[mid] == v) return mid;
        if (U[mid] < v) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *X = malloc(sizeof(int) * (n + 1));
    X[0] = 0;
    for (int i = 0; i < n; i++) { int a; scanf("%d", &a); X[i + 1] = X[i] ^ a; }
    Item *t = malloc(sizeof(Item) * (n + 1));
    for (int i = 0; i <= n; i++) { t[i].v = X[i]; t[i].pos = i; }
    qsort(t, n + 1, sizeof(Item), cmp);
    U = malloc(sizeof(int) * (n + 1));
    m = 0;
    for (int i = 0; i <= n; i++) if (m == 0 || U[m - 1] != t[i].v) U[m++] = t[i].v;
    long long *seen = calloc(m, sizeof(long long)), cnt = 0;
    seen[rank_of(0)] = 1;
    for (int j = 1; j <= n; j++) {
        int w = rank_of(X[j] ^ k);
        if (w >= 0) cnt += seen[w];
        seen[rank_of(X[j])]++;
    }
    printf("%lld\n", cnt);
    return 0;
}
