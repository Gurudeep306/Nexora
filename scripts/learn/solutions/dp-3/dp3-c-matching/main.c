#include <stdio.h>

#define N 200000
int par[N], head[N], nxt[N], order[N], fr[N], any[N];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) head[i] = -1;
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    int len = 1;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i >= 0; i--) {                /* fr: u left free, any: no condition */
        int u = order[i], base = 0;
        for (int c = head[u]; c != -1; c = nxt[c]) base += any[c];
        fr[u] = base;
        int best = base;
        for (int c = head[u]; c != -1; c = nxt[c])    /* pair u with c */
            if (base - any[c] + fr[c] + 1 > best) best = base - any[c] + fr[c] + 1;
        any[u] = best;
    }
    printf("%d\n", any[0]);
    return 0;
}
