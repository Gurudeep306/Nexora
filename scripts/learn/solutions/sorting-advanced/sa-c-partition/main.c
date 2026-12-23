#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), p, t;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    p = a[n - 1];
    int i = -1;
    for (int j = 0; j < n - 1; j++)
        if (a[j] <= p) { i++; t = a[i]; a[i] = a[j]; a[j] = t; }
    t = a[i + 1]; a[i + 1] = a[n - 1]; a[n - 1] = t;
    printf("%d\n", i + 1);
    for (int k = 0; k < n; k++) printf(k ? " %lld" : "%lld", a[k]);
    printf("\n");
    return 0;
}
