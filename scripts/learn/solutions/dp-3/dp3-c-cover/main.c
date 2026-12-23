#include <stdio.h>

#define N 200000
int par[N], head[N], nxt[N], order[N], in_[N], out[N];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { head[i] = -1; in_[i] = 1; }
    for (int i = 1; i < n; i++) { scanf("%d", &par[i]); par[i]--; nxt[i] = head[par[i]]; head[par[i]] = i; }
    int len = 1;
    for (int i = 0; i < len; i++) for (int c = head[order[i]]; c != -1; c = nxt[c]) order[len++] = c;
    for (int i = n - 1; i > 0; i--) {                 /* in_: guard at u, out: none */
        int u = order[i], p = par[u];
        in_[p] += in_[u] < out[u] ? in_[u] : out[u];  /* p watches the path to u */
        out[p] += in_[u];                             /* u must watch it */
    }
    printf("%d\n", in_[0] < out[0] ? in_[0] : out[0]);
    return 0;
}
