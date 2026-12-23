#include <stdio.h>
#include <stdlib.h>

static int *parent, *sz;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

static int cmp_ll(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

static int cmp_desc(const void *a, const void *b) {
    return *(const int *)b - *(const int *)a;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    parent = malloc((n + 1) * sizeof(int));
    sz = malloc((n + 1) * sizeof(int));
    for (int i = 0; i <= n; i++) { parent[i] = i; sz[i] = 1; }
    /* pack (number, account) into one value and sort: equal numbers become neighbours */
    long long *pairs = malloc((size_t)5 * n * sizeof(long long));
    int cnt = 0;
    for (int p = 1; p <= n; p++) {
        int k;
        if (scanf("%d", &k) != 1) return 0;
        while (k--) {
            long long x;
            if (scanf("%lld", &x) != 1) return 0;
            pairs[cnt++] = (x << 17) | p;
        }
    }
    qsort(pairs, cnt, sizeof(long long), cmp_ll);
    for (int i = 1; i < cnt; i++) {
        if ((pairs[i] >> 17) != (pairs[i - 1] >> 17)) continue;
        int a = find((int)(pairs[i] & 131071)), b = find((int)(pairs[i - 1] & 131071));
        if (a != b) {
            if (sz[a] < sz[b]) { int t = a; a = b; b = t; }
            parent[b] = a;
            sz[a] += sz[b];
        }
    }
    int *sizes = malloc(n * sizeof(int)), c = 0;
    for (int r = 1; r <= n; r++) if (find(r) == r) sizes[c++] = sz[r];
    qsort(sizes, c, sizeof(int), cmp_desc);
    printf("%d\n", c);
    for (int i = 0; i < c; i++) printf(i ? " %d" : "%d", sizes[i]);
    printf("\n");
    return 0;
}
