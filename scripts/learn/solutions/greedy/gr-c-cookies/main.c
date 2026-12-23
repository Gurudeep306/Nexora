#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    long long *g = malloc(sizeof(long long) * n), *s = malloc(sizeof(long long) * m);
    for (int i = 0; i < n; i++) scanf("%lld", &g[i]);
    for (int j = 0; j < m; j++) scanf("%lld", &s[j]);
    qsort(g, n, sizeof(long long), cmp);
    qsort(s, m, sizeof(long long), cmp);
    int i = 0;                                  /* least greedy child still unhappy */
    for (int j = 0; j < m && i < n; j++)
        if (s[j] >= g[i]) i++;                  /* smallest cookie that is enough */
    printf("%d\n", i);
    return 0;
}
