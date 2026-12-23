#include <stdio.h>

#define N 200000
#define MOD 1000000007LL
int par[N], head[N], nxt[N], order[N];
long long white[N], black[N];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { head[i] = -1; white[i] = black[i] = 1; }
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    int len = 1;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i > 0; i--) {
        int u = order[i], p = par[u];
        white[p] = white[p] * ((white[u] + black[u]) % MOD) % MOD;   /* white parent: child is free */
        black[p] = black[p] * white[u] % MOD;                        /* black parent: child is white */
    }
    printf("%lld\n", (white[0] + black[0]) % MOD);
    return 0;
}
