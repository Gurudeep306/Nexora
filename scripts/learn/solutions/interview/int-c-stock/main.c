#include <stdio.h>

int main(void) {
    int n;
    long long low, best = 0, x;
    if (scanf("%d %lld", &n, &low) != 2) return 0;
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        if (x < low) low = x;                       /* a cheaper day to buy */
        else if (x - low > best) best = x - low;    /* sell today */
    }
    printf("%lld\n", best);
    return 0;
}
