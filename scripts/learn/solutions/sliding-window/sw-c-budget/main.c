#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    long long B;
    static char x[1100000], y[1100000];
    if (scanf("%lld %1099999s %1099999s", &B, x, y) != 3) return 0;
    int n = strlen(x), l = 0, best = 0;
    long long cost = 0;
    for (int r = 0; r < n; r++) {
        cost += abs(x[r] - y[r]);
        while (cost > B) { cost -= abs(x[l] - y[l]); l++; }
        if (r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
