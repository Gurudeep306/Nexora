#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n), total = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); total += a[i]; }
    int w = n - k;
    if (w == 0) { printf("%lld\n", total); return 0; }
    long long s = 0;
    for (int i = 0; i < w; i++) s += a[i];
    long long low = s;
    for (int r = w; r < n; r++) {
        s += a[r] - a[r - w];
        if (s < low) low = s;
    }
    printf("%lld\n", total - low);
    return 0;
}
