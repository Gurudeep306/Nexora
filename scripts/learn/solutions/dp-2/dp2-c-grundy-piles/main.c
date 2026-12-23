#include <stdio.h>
#include <string.h>

int mv[15], piles[100005], g[100005];

int main(void) {
    int m, k, N = 0;
    scanf("%d", &m);
    for (int i = 0; i < m; i++) scanf("%d", &mv[i]);
    scanf("%d", &k);
    for (int i = 0; i < k; i++) { scanf("%d", &piles[i]); if (piles[i] > N) N = piles[i]; }
    for (int x = 1; x <= N; x++) {
        char seen[16];
        memset(seen, 0, sizeof seen);
        for (int i = 0; i < m; i++) if (mv[i] <= x) seen[g[x - mv[i]]] = 1;
        int v = 0;
        while (seen[v]) v++;                           /* mex: smallest value no move reaches */
        g[x] = v;
    }
    int total = 0;
    for (int i = 0; i < k; i++) total ^= g[piles[i]];
    puts(total ? "First" : "Second");
    return 0;
}
