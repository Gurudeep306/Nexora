#include <stdio.h>

#define N 200000
int par[N], head[N], nxt[N], order[N], a[N], b[N];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) head[i] = -1;
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    int len = 1, best = 0;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i >= 0; i--) {                /* a, b: the two longest chains down */
        int u = order[i];
        if (a[u] + b[u] > best) best = a[u] + b[u];   /* the path that turns at u */
        if (u) {
            int p = par[u], x = a[u] + 1;
            if (x > a[p]) { b[p] = a[p]; a[p] = x; }
            else if (x > b[p]) b[p] = x;
        }
    }
    printf("%d\n", best);
    return 0;
}
