#include <stdio.h>
#include <string.h>

int piles[100005], g[1005];
char seen[2100];

int main(void) {
    int k, N = 0;
    scanf("%d", &k);
    for (int i = 0; i < k; i++) { scanf("%d", &piles[i]); if (piles[i] > N) N = piles[i]; }
    for (int x = 3; x <= N; x++) {
        memset(seen, 0, sizeof seen);
        for (int a = 1; a < x - a; a++) seen[g[a] ^ g[x - a]] = 1;   /* split into a and x - a */
        int v = 0;
        while (seen[v]) v++;                                        /* mex */
        g[x] = v;
    }
    int total = 0;
    for (int i = 0; i < k; i++) total ^= g[piles[i]];
    puts(total ? "First" : "Second");
    return 0;
}
