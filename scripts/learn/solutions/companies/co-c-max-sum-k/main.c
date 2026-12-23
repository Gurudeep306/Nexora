#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long cur = 0;
    for (int i = 0; i < k; i++) cur += a[i];         /* the first window */
    long long best = cur;
    for (int i = k; i < n; i++) {
        cur += a[i] - a[i - k];                       /* add the new value, drop the oldest */
        if (cur > best) best = cur;
    }
    printf("%lld\n", best);
    free(a);
    return 0;
}
