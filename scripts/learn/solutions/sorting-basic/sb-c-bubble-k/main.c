#include <stdio.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    static long long a[1000];
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int passes = k < n - 1 ? k : n - 1;
    for (int i = 0; i < passes; i++)
        for (int j = 0; j + 1 < n - i; j++)
            if (a[j] > a[j + 1]) { long long t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; }
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", a[i]);
    return 0;
}
