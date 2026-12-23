#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    long long *k = malloc(sizeof(long long) * n);
    int *len = calloc(m, sizeof(int));
    for (int i = 0; i < n; i++) scanf("%lld", &k[i]);
    qsort(k, n, sizeof(long long), cmp);
    for (int i = 0; i < n; i++) if (i == 0 || k[i] != k[i - 1]) len[k[i] % m]++;
    int longest = 0, empty = 0;
    for (int b = 0; b < m; b++) { if (len[b] > longest) longest = len[b]; if (!len[b]) empty++; }
    printf("%d %d\n", longest, empty);
    return 0;
}
