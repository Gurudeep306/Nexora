#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    if (k <= 1) { printf("0\n"); return 0; }
    long long prod = 1, count = 0;
    int l = 0;
    for (int r = 0; r < n; r++) {
        prod *= a[r];
        while (prod >= k) prod /= a[l++];
        count += r - l + 1;
    }
    printf("%lld\n", count);
    return 0;
}
