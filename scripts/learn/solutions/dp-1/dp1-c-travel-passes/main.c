#include <stdio.h>

long long best[366];
char travel[366];

long long mn(long long a, long long b) { return a < b ? a : b; }

int main(void) {
    int n, last = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { int d; scanf("%d", &d); travel[d] = 1; last = d; }
    long long p1, p7, p30;
    scanf("%lld %lld %lld", &p1, &p7, &p30);
    for (int d = 1; d <= last; d++) {
        if (!travel[d]) { best[d] = best[d - 1]; continue; }
        best[d] = mn(best[d - 1] + p1,                   /* a pass that ends today */
                  mn(best[d - 7 > 0 ? d - 7 : 0] + p7, best[d - 30 > 0 ? d - 30 : 0] + p30));
    }
    printf("%lld\n", best[last]);
    return 0;
}
