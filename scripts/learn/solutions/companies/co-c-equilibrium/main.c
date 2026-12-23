#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), total = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); total += a[i]; }
    long long left = 0;                                /* sum of a[0..i-1] */
    int ans = -1;
    for (int i = 0; i < n; i++) {
        if (left == total - left - a[i]) { ans = i; break; }
        left += a[i];
    }
    printf("%d\n", ans);
    free(a);
    return 0;
}
