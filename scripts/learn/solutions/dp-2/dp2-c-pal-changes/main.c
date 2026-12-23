#include <stdio.h>
#include <string.h>

char s[105];
int cost[105][105], best[105], nb[105];

int main(void) {
    int k;
    scanf("%104s %d", s, &k);
    int n = strlen(s);
    for (int len = 2; len <= n; len++)
        for (int i = 0; i + len - 1 < n; i++) {
            int j = i + len - 1;
            cost[i][j] = (len > 2 ? cost[i + 1][j - 1] : 0) + (s[i] != s[j]);   /* mismatched pairs */
        }
    const int INF = 1000000000;
    for (int j = 0; j <= n; j++) best[j] = j == 0 ? 0 : INF;
    for (int p = 1; p <= k; p++) {
        for (int j = 0; j <= n; j++) nb[j] = INF;
        for (int j = p; j <= n; j++)
            for (int i = p - 1; i < j; i++)                    /* last piece s[i..j-1] */
                if (best[i] < INF && best[i] + cost[i][j - 1] < nb[j]) nb[j] = best[i] + cost[i][j - 1];
        memcpy(best, nb, sizeof best);
    }
    printf("%d\n", best[n]);
    return 0;
}
