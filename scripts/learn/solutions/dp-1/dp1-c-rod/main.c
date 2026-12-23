#include <stdio.h>

long long price[3001], best[3001];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) scanf("%lld", &price[i]);
    for (int len = 1; len <= n; len++)
        for (int p = 1; p <= len; p++)              /* the last piece has length p */
            if (price[p] + best[len - p] > best[len]) best[len] = price[p] + best[len - p];
    printf("%lld\n", best[n]);
    return 0;
}
