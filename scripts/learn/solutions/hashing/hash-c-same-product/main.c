#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int m = n * (n - 1) / 2, p = 0;
    int *prod = malloc(sizeof(int) * (m > 0 ? m : 1));
    for (int i = 0; i < n; i++) for (int j = i + 1; j < n; j++) prod[p++] = a[i] * a[j];
    qsort(prod, m, sizeof(int), cmp);
    long long total = 0;
    for (int i = 0; i < m;) {
        int j = i;
        while (j < m && prod[j] == prod[i]) j++;
        long long c = j - i;
        total += 8 * (c * (c - 1) / 2);
        i = j;
    }
    printf("%lld\n", total);
    return 0;
}
