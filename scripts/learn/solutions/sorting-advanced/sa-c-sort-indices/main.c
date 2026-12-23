#include <stdio.h>
#include <stdlib.h>

static long long *a;

static int cmp(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    if (a[x] != a[y]) return a[x] < a[y] ? -1 : 1;
    return x - y;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    int *idx = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); idx[i] = i; }
    qsort(idx, n, sizeof(int), cmp);
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", idx[i] + 1);
    printf("\n");
    return 0;
}
