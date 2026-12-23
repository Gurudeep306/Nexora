#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), v, t;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    v = a[0];
    int lt = 0, i = 0, gt = n - 1;
    while (i <= gt) {
        if (a[i] < v) { t = a[lt]; a[lt] = a[i]; a[i] = t; lt++; i++; }
        else if (a[i] > v) { t = a[gt]; a[gt] = a[i]; a[i] = t; gt--; }
        else i++;
    }
    printf("%d %d\n", lt, gt);
    for (int k = 0; k < n; k++) printf(k ? " %lld" : "%lld", a[k]);
    printf("\n");
    return 0;
}
