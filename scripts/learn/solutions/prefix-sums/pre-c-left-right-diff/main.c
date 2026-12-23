#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), total = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); total += a[i]; }
    long long left = 0;
    for (int i = 0; i < n; i++) {
        long long d = left - (total - left - a[i]);
        printf(i + 1 < n ? "%lld " : "%lld\n", d < 0 ? -d : d);
        left += a[i];
    }
    return 0;
}
