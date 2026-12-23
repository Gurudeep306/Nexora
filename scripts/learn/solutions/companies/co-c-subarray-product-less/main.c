#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n; long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long prod = 1, ans = 0;
    int left = 0;
    for (int right = 0; right < n; right++) {
        prod *= a[right];                                 /* stays below k * 1000 */
        while (left <= right && prod >= k) prod /= a[left++];   /* shrink until the product is small */
        ans += right - left + 1;                          /* every start in [left, right] works */
    }
    printf("%lld\n", ans);
    free(a);
    return 0;
}
