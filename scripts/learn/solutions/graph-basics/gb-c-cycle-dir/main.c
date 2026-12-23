#include <stdio.h>
#include <stdlib.h>

enum { WHITE, GREY, BLACK };

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d", &eu[i], &ev[i]);
        start[eu[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
    }
    char *color = calloc(n + 1, 1);
    int *nxt = malloc(sizeof(int) * (n + 1)); /* next arrow per node */
    for (int u = 0; u <= n; u++) nxt[u] = start[u];
    int *st = malloc(sizeof(int) * (n + 1));
    for (int s = 1; s <= n; s++) {
        if (color[s] != WHITE) continue;
        int top = 0;
        color[s] = GREY;
        st[top++] = s;
        while (top > 0) {
            int u = st[top - 1];
            if (nxt[u] < start[u + 1]) {
                int v = nb[nxt[u]++];
                if (color[v] == GREY) { printf("YES\n"); return 0; } /* an arrow back into the current path */
                if (color[v] == WHITE) { color[v] = GREY; st[top++] = v; }
            } else {
                color[u] = BLACK; /* fully explored */
                top--;
            }
        }
    }
    printf("NO\n");
    return 0;
}
