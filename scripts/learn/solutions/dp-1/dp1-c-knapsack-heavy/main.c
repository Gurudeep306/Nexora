#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n; long long W;
    scanf("%d %lld", &n, &W);
    long long w[100]; int v[100], total = 0;
    for (int i = 0; i < n; i++) { scanf("%lld %d", &w[i], &v[i]); total += v[i]; }
    const long long INF = (long long)4e18;
    long long *least = malloc(sizeof(long long) * (total + 1));   /* lightest set worth x */
    for (int x = 0; x <= total; x++) least[x] = INF;
    least[0] = 0;
    for (int i = 0; i < n; i++)
        for (int x = total; x >= v[i]; x--)
            if (least[x - v[i]] != INF && least[x - v[i]] + w[i] < least[x]) least[x] = least[x - v[i]] + w[i];
    int ans = 0;
    for (int x = total; x >= 0; x--) if (least[x] <= W) { ans = x; break; }
    printf("%d\n", ans);
    free(least);
    return 0;
}
