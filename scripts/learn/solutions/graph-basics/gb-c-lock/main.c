#include <stdio.h>

static char dead[10000];
static int dist[10000], q[10000];

int main(void) {
    int target, k;
    if (scanf("%d %d", &target, &k) != 2) return 0;
    for (int i = 0; i < k; i++) {
        int x;
        scanf("%d", &x);
        dead[x] = 1;
    }
    if (dead[0]) { printf("-1\n"); return 0; }
    const int place[4] = {1, 10, 100, 1000};
    for (int i = 0; i < 10000; i++) dist[i] = -1;
    int head = 0, tail = 0;
    dist[0] = 0;
    q[tail++] = 0;
    while (head < tail) {
        int u = q[head++];
        if (u == target) { printf("%d\n", dist[u]); return 0; }
        for (int i = 0; i < 4; i++) {
            int p = place[i], d = (u / p) % 10;
            int nds[2] = {(d + 1) % 10, (d + 9) % 10}; /* one step up or down, wrapping */
            for (int j = 0; j < 2; j++) {
                int v = u + (nds[j] - d) * p;
                if (dist[v] == -1 && !dead[v]) { dist[v] = dist[u] + 1; q[tail++] = v; }
            }
        }
    }
    printf("-1\n");
    return 0;
}
