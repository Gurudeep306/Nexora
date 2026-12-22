#include <stdio.h>
#include <stdlib.h>

/* sort, then each run of equal values is one count */
int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    long long best = a[0]; int bc = 0;
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && a[j] == a[i]) j++;
        if (j - i > bc) { bc = j - i; best = a[i]; }   /* runs come smallest first, so ties keep the smaller */
        i = j;
    }
    printf("%lld\n", best);
    return 0;
}
