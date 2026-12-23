#include <stdio.h>
#include <string.h>

static int R, C;
static int h[90000], st[90000];
static char west[90000], east[90000];

/* every cell reachable from the coast by stepping to equal or higher neighbours */
static void climb(char *ok, const int *starts, int ns) {
    int top = 0;
    memset(ok, 0, R * C);
    for (int i = 0; i < ns; i++)
        if (!ok[starts[i]]) { ok[starts[i]] = 1; st[top++] = starts[i]; }
    while (top > 0) {
        int u = st[--top], r = u / C, c = u % C;
        int nb[4], k = 0;
        if (r > 0) nb[k++] = u - C;
        if (r < R - 1) nb[k++] = u + C;
        if (c > 0) nb[k++] = u - 1;
        if (c < C - 1) nb[k++] = u + 1;
        for (int j = 0; j < k; j++)
            if (!ok[nb[j]] && h[nb[j]] >= h[u]) { ok[nb[j]] = 1; st[top++] = nb[j]; }
    }
}

int main(void) {
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int i = 0; i < R * C; i++) scanf("%d", &h[i]);
    static int ws[1200], es[1200];
    int nw = 0, ne = 0;
    for (int c = 0; c < C; c++) { ws[nw++] = c; es[ne++] = (R - 1) * C + c; }
    for (int r = 0; r < R; r++) { ws[nw++] = r * C; es[ne++] = r * C + C - 1; }
    climb(west, ws, nw);
    climb(east, es, ne);
    int count = 0;
    for (int i = 0; i < R * C; i++) count += west[i] && east[i];
    printf("%d\n", count);
    return 0;
}
