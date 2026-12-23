#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}
static int uniq(long long *a, int n) {      /* sort, drop repeats, return new length */
    qsort(a, n, sizeof(long long), cmp);
    int k = 0;
    for (int i = 0; i < n; i++) if (k == 0 || a[i] != a[k - 1]) a[k++] = a[i];
    return k;
}

int main(void) {
    int n, m;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    scanf("%d", &m);
    long long *b = malloc(sizeof(long long) * m);
    for (int i = 0; i < m; i++) scanf("%lld", &b[i]);
    n = uniq(a, n); m = uniq(b, m);
    int i = 0, j = 0, printed = 0;
    while (i < n && j < m) {                 /* walk both sorted lists together */
        if (a[i] < b[j]) i++;
        else if (a[i] > b[j]) j++;
        else { printf(printed ? " %lld" : "%lld", a[i]); printed = 1; i++; j++; }
    }
    puts(printed ? "" : "EMPTY");
    return 0;
}
