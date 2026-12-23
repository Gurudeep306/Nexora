#include <stdio.h>

#define N 200000
int par[N], head[N], nxt[N], order[N], d1[N], d2[N], via[N], up[N];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { head[i] = -1; via[i] = -1; }
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    int len = 1;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i > 0; i--) {                 /* the two longest chains down */
        int u = order[i], p = par[u], h = d1[u] + 1;
        if (h > d1[p]) { d2[p] = d1[p]; d1[p] = h; via[p] = u; }
        else if (h > d2[p]) d2[p] = h;
    }
    for (int i = 1; i < n; i++) {                     /* the longest path that starts upward */
        int c = order[i], p = par[c];
        int other = via[p] == c ? d2[p] : d1[p];      /* p's best chain that avoids c */
        up[c] = 1 + (up[p] > other ? up[p] : other);
    }
    for (int u = 0; u < n; u++) printf(u ? " %d" : "%d", d1[u] > up[u] ? d1[u] : up[u]);
    printf("\n");
    return 0;
}
