#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long best;
    scanf("%lld", &best);             /* the first card */
    for (int i = 1; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (x > best) best = x;       /* keep the taller one */
    }
    printf("%lld\n", best);
    return 0;
}
