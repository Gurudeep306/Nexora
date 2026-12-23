#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *c = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &c[i]);
    long long a = 0, b = 0;                     /* best[i - 2], best[i - 1] */
    for (int i = 2; i <= n; i++) {
        long long x = b + c[i - 1], y = a + c[i - 2];
        long long cur = x < y ? x : y;
        a = b; b = cur;
    }
    printf("%lld\n", b);
    free(c);
    return 0;
}
