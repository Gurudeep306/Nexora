#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    long long L;
    if (scanf("%d %lld", &n, &L) != 2) return 0;
    long long *w = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &w[i]);
    qsort(w, n, sizeof(long long), cmp);
    int i = 0, j = n - 1, boats = 0;
    while (i <= j) {
        if (w[i] + w[j] <= L) i++;
        j--;
        boats++;
    }
    printf("%d\n", boats);
    return 0;
}
