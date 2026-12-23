#include <stdio.h>

#define N 200000
typedef long long ll;
int par[N], head[N], nxt[N], order[N];
ll sz[N], down[N], ans[N];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { head[i] = -1; sz[i] = 1; }
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    int len = 1;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i > 0; i--) {                 /* children first */
        int u = order[i], p = par[u];
        sz[p] += sz[u];
        down[p] += down[u] + sz[u];
    }
    ans[0] = down[0];
    for (int i = 1; i < n; i++) {                     /* parents first: move the root to c */
        int c = order[i];
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c]);
    }
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", ans[i]);
    printf("\n");
    return 0;
}
