#include <stdio.h>
#include <string.h>

#define MAXT 100005
#define MAXN 100005   /* nodes: 1 + total pattern length */

static char text[MAXT], w[MAXT];
static int go[MAXN][26], fail[MAXN], order[MAXN], term[10005], len[10005];

int main(void) {
    int k, m = 1;
    if (scanf("%100004s %d", text, &k) != 2) return 0;
    memset(go, -1, sizeof go);
    for (int p = 0; p < k; p++) {
        if (scanf("%100004s", w) != 1) return 0;
        len[p] = strlen(w);
        int u = 0;
        for (int i = 0; w[i]; i++) {
            int c = w[i] - 'a';
            if (go[u][c] < 0) go[u][c] = m++;
            u = go[u][c];
        }
        term[p] = u;   /* node where pattern p ends */
    }
    int head = 0, tail = 0;   /* order: BFS order (by depth) */
    for (int c = 0; c < 26; c++) {
        if (go[0][c] < 0) go[0][c] = 0;
        else order[tail++] = go[0][c];
    }
    while (head < tail) {
        int u = order[head++];
        for (int c = 0; c < 26; c++) {
            int v = go[u][c];
            if (v < 0) go[u][c] = go[fail[u]][c];   /* missing edge: borrow the fallback's move */
            else { fail[v] = go[fail[u]][c]; order[tail++] = v; }
        }
    }
    static int first[MAXN];
    const int INF = 2147483647;
    for (int i = 0; i < m; i++) first[i] = INF;   /* earliest text index that ends in each node */
    for (int i = 0, u = 0; text[i]; i++) {
        u = go[u][text[i] - 'a'];
        if (first[u] == INF) first[u] = i;
    }
    for (int i = tail - 1; i >= 0; i--) {   /* deepest first: also ends at every link target */
        int v = order[i];
        if (first[v] < first[fail[v]]) first[fail[v]] = first[v];
    }
    for (int p = 0; p < k; p++) printf("%d\n", first[term[p]] == INF ? -1 : first[term[p]] - len[p] + 1);
    return 0;
}
