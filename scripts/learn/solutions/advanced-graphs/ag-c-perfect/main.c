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
    int nl, nr, m;
    if (scanf("%d %d %d", &nl, &nr, &m) != 3) return 0;
    int *eu = malloc((m + 1) * sizeof(int)), *ev = malloc((m + 1) * sizeof(int));
    for (int i = 0; i < m; i++) {
        if (scanf("%d %d", &eu[i], &ev[i]) != 2) return 0;
        eu[i]--; ev[i]--;
    }
    int best = maxMatching(nl, nr, eu, ev, m);
    puts(best == nl ? "YES" : "NO");
    return 0;
}
