#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long low = 1LL << 60, best = 0;
    for (int i = 0; i < n; i++) {
        long long p;
        scanf("%lld", &p);
        if (p - low > best) best = p - low;   /* sell today after the cheapest earlier day */
        if (p < low) low = p;
    }
    printf("%lld\n", best);
    return 0;
}
