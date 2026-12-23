#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

#define N 1000
#define NEG (LLONG_MIN / 4)
typedef long long ll;
int par[N], head[N], nxt[N], order[N], sz[N];
ll val[N], *dp[N];

int main(void) {
    int n, K;
    scanf("%d %d", &n, &K);
    for (int i = 0; i < n; i++) head[i] = -1;
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    for (int i = 0; i < n; i++) scanf("%lld", &val[i]);
    int len = 1;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i >= 0; i--) {                /* dp[u][j]: j rooms, u open, connected */
        int u = order[i];
        ll *cur = malloc(2 * sizeof(ll));
        int cs = 1;                                   /* cur holds sizes 0..cs */
        cur[0] = NEG; cur[1] = val[u];
        for (int c = head[u]; c != -1; c = nxt[c]) {
            ll *dc = dp[c];
            int ds = sz[c], lim = cs + ds < K ? cs + ds : K;
            ll *nw = malloc((lim + 1) * sizeof(ll));
            for (int a = 0; a <= lim; a++) nw[a] = a <= cs ? cur[a] : NEG;   /* skip the child */
            for (int a = 1; a <= cs; a++) {
                if (cur[a] == NEG) continue;
                for (int b = 1; b <= ds && a + b <= lim; b++)
                    if (dc[b] != NEG && cur[a] + dc[b] > nw[a + b]) nw[a + b] = cur[a] + dc[b];
            }
            free(cur); free(dc);
            cur = nw; cs = lim;
        }
        dp[u] = cur; sz[u] = cs;
    }
    printf("%lld\n", dp[0][K]);
    return 0;
}
