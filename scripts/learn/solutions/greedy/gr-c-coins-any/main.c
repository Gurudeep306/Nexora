#include <stdio.h>

int main(void) {
    int k, x, coins[55];
    static int best[10005];
    const int INF = 1 << 30;
    scanf("%d %d", &k, &x);
    for (int i = 0; i < k; i++) scanf("%d", &coins[i]);
    best[0] = 0;
    for (int a = 1; a <= x; a++) {
        best[a] = INF;
        for (int i = 0; i < k; i++)
            if (coins[i] <= a && best[a - coins[i]] + 1 < best[a])
                best[a] = best[a - coins[i]] + 1;   /* coins[i] is the last coin */
    }
    printf("%d\n", best[x] >= INF ? -1 : best[x]);
    return 0;
}
