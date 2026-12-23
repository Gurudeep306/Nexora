#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int k = 0; k < n; k++) scanf("%lld", &a[k]);
    long long pivot = a[n - 1], t;
    int i = 0;
    for (int j = 0; j < n - 1; j++)
        if (a[j] < pivot) { t = a[i]; a[i] = a[j]; a[j] = t; i++; }
    t = a[i]; a[i] = a[n - 1]; a[n - 1] = t;
    printf("%d\n", i);
    for (int k = 0; k < n; k++) printf(k + 1 < n ? "%lld " : "%lld\n", a[k]);
    return 0;
}
