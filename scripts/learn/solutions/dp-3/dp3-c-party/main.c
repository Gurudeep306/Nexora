#include <stdio.h>

#define N 200000
typedef long long ll;
int par[N], head[N], nxt[N], order[N];
ll take[N], skip[N];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) head[i] = -1;
    par[0] = -1;
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    for (int i = 0; i < n; i++) scanf("%lld", &take[i]);
    int len = 1;                                      /* BFS order: parents before children */
    order[0] = 0;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i > 0; i--) {                 /* children before parents */
        int u = order[i], p = par[u];
        take[p] += skip[u];                           /* u's boss comes: u stays home */
        skip[p] += take[u] > skip[u] ? take[u] : skip[u];   /* boss stays home: u is free */
    }
    printf("%lld\n", take[0] > skip[0] ? take[0] : skip[0]);
    return 0;
}
