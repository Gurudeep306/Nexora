#include <stdio.h>

int main(void) {
    int n;
    long long x;
    scanf("%d %lld", &n, &x);
    long long cur = x, best = x;                /* best stretch ending here, best overall */
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        cur = x + (cur > 0 ? cur : 0);          /* extend only if it helps */
        if (cur > best) best = cur;
    }
    printf("%lld\n", best);
    return 0;
}
