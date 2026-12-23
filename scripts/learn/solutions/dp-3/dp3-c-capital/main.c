#include <stdio.h>

#define N 200000
int head[N], to[2 * N], cost[2 * N], nxt[2 * N], par[N], pc[N], order[N], ans[N];
char seen[N];

int main(void) {
    int n, ec = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) head[i] = -1;
    for (int e = 0; e < n - 1; e++) {
        int a, b;
        scanf("%d %d", &a, &b);
        a--, b--;
        to[ec] = b; cost[ec] = 0; nxt[ec] = head[a]; head[a] = ec++;   /* along the road: no turn */
        to[ec] = a; cost[ec] = 1; nxt[ec] = head[b]; head[b] = ec++;   /* against it: one turn */
    }
    int len = 1;
    seen[0] = 1;
    for (int i = 0; i < len; i++)
        for (int e = head[order[i]]; e != -1; e = nxt[e])
            if (!seen[to[e]]) { int w = to[e]; seen[w] = 1; par[w] = order[i]; pc[w] = cost[e]; order[len++] = w; }
    for (int i = 1; i < n; i++) ans[0] += pc[i];
    for (int i = 1; i < n; i++) {                     /* move the capital from p to c */
        int c = order[i];
        ans[c] = ans[par[c]] + (pc[c] == 0 ? 1 : -1);
    }
    int best = ans[0];
    for (int i = 1; i < n; i++) if (ans[i] < best) best = ans[i];
    printf("%d\n", best);
    for (int i = 0, first = 1; i < n; i++)
        if (ans[i] == best) { printf(first ? "%d" : " %d", i + 1); first = 0; }
    printf("\n");
    return 0;
}
