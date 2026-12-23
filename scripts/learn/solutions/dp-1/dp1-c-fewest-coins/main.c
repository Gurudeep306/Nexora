#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int k, x, coins[100];
    scanf("%d %d", &k, &x);
    for (int i = 0; i < k; i++) scanf("%d", &coins[i]);
    const int INF = 1 << 29;
    int *best = malloc(sizeof(int) * (x + 1));
    best[0] = 0;
    for (int a = 1; a <= x; a++) {
        best[a] = INF;
        for (int i = 0; i < k; i++)
            if (coins[i] <= a && best[a - coins[i]] + 1 < best[a]) best[a] = best[a - coins[i]] + 1;
    }
    printf("%d\n", best[x] >= INF ? -1 : best[x]);
    free(best);
    return 0;
}
