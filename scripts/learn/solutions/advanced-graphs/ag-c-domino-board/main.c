#include <stdio.h>
#include <stdlib.h>

/* Kuhn's matching: give each left node a partner, moving earlier partners
   along an augmenting path when they have another choice. */
static int *mStart, *mTo, *owner, *seenAt, stamp = 0;

static int tryKuhn(int u) {
    for (int j = mStart[u]; j < mStart[u + 1]; j++) {
        int v = mTo[j];
        if (seenAt[v] == stamp) continue;
        seenAt[v] = stamp;
        if (owner[v] == -1 || tryKuhn(owner[v])) { owner[v] = u; return 1; }
    }
    return 0;
}

/* eu[i] (left, 0-based) may pair with ev[i] (right, 0-based), i < cnt */
static int maxMatching(int nl, int nr, const int *eu, const int *ev, int cnt) {
    mStart = calloc(nl + 2, sizeof(int));
    mTo = malloc((cnt + 1) * sizeof(int));
    int *pos = malloc((nl + 1) * sizeof(int));
    for (int i = 0; i < cnt; i++) mStart[eu[i] + 1]++;
    for (int u = 0; u < nl; u++) mStart[u + 1] += mStart[u];
    for (int u = 0; u < nl; u++) pos[u] = mStart[u];
    for (int i = 0; i < cnt; i++) mTo[pos[eu[i]]++] = ev[i];
    owner = malloc((nr + 1) * sizeof(int));
    seenAt = calloc(nr + 1, sizeof(int));
    for (int v = 0; v < nr; v++) owner[v] = -1;
    int res = 0;
    for (int u = 0; u < nl; u++) {
        stamp++;
        if (tryKuhn(u)) res++;
    }
    return res;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    static char g[32][40];
    for (int r = 0; r < n; r++) if (scanf("%39s", g[r]) != 1) return 0;
    int *eu = malloc(4 * n * m * sizeof(int) + 4), *ev = malloc(4 * n * m * sizeof(int) + 4), cnt = 0;
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    for (int r = 0; r < n; r++)
        for (int c = 0; c < m; c++) {
            if (g[r][c] != '.' || (r + c) % 2) continue;   /* black squares on the left */
            for (int d = 0; d < 4; d++) {
                int rr = r + dr[d], cc = c + dc[d];
                if (rr >= 0 && rr < n && cc >= 0 && cc < m && g[rr][cc] == '.') {
                    eu[cnt] = r * m + c;
                    ev[cnt++] = rr * m + cc;
                }
            }
        }
    printf("%d\n", maxMatching(n * m, n * m, eu, ev, cnt));
    return 0;
}
