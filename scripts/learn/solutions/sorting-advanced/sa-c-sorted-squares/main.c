#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *out = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int i = 0, j = n - 1;
    for (int k = n - 1; k >= 0; k--) {
        long long x = a[i] < 0 ? -a[i] : a[i], y = a[j] < 0 ? -a[j] : a[j];
        if (x > y) { out[k] = a[i] * a[i]; i++; }
        else { out[k] = a[j] * a[j]; j--; }
    }
    for (int k = 0; k < n; k++) printf(k ? " %lld" : "%lld", out[k]);
    printf("\n");
    return 0;
}
