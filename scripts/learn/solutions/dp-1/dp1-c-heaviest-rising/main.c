#include <stdio.h>

long long a[2500], best[2500];

int main(void) {
    int n;
    long long ans = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = 0; i < n; i++) {
        best[i] = a[i];                             /* heaviest run ending exactly at i */
        for (int j = 0; j < i; j++)
            if (a[j] < a[i] && best[j] + a[i] > best[i]) best[i] = best[j] + a[i];
        if (best[i] > ans) ans = best[i];
    }
    printf("%lld\n", ans);
    return 0;
}
