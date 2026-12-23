#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *b = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    memcpy(b, a, sizeof(long long) * n);
    qsort(b, n, sizeof(long long), cmp);
    int diff = 0;
    for (int i = 0; i < n; i++) if (a[i] != b[i]) diff++;
    printf(diff == 0 || diff == 2 ? "YES\n" : "NO\n");
    return 0;
}
