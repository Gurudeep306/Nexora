#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *b = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = 0; i < n; i++) scanf("%lld", &b[i]);
    qsort(a, n, sizeof(long long), cmp);
    qsort(b, n, sizeof(long long), cmp);
    int same = 1;
    for (int i = 0; i < n && same; i++) if (a[i] != b[i]) same = 0;
    printf(same ? "YES\n" : "NO\n");
    return 0;
}
