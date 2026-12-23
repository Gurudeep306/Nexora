#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n; long long k;
    scanf("%d %lld", &n, &k);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    for (int i = 0; i < n && k > 0 && a[i] < 0; i++) { a[i] = -a[i]; k--; }   /* most negative first */
    long long sum = 0, mn = a[0];
    for (int i = 0; i < n; i++) { sum += a[i]; if (a[i] < mn) mn = a[i]; }
    if (k % 2 == 1) sum -= 2 * mn;               /* one flip must stay */
    printf("%lld\n", sum);
    return 0;
}
