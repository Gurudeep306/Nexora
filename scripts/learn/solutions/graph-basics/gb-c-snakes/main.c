#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int N, k;
    if (scanf("%d %d", &N, &k) != 2) return 0;
    int *jump = malloc(sizeof(int) * (N + 1));
    for (int x = 0; x <= N; x++) jump[x] = x;
    for (int i = 0; i < k; i++) {
        int a, b;
        scanf("%d %d", &a, &b);
        jump[a] = b;
    }
    int *dist = malloc(sizeof(int) * (N + 1));
    for (int x = 0; x <= N; x++) dist[x] = -1;
    int *q = malloc(sizeof(int) * (N + 1));
    int head = 0, tail = 0;
    dist[1] = 0;
    q[tail++] = 1;
    while (head < tail) {
        int u = q[head++];
        for (int d = 1; d <= 6 && u + d <= N; d++) {
            int v = jump[u + d]; /* where you end up after any snake or ladder */
            if (dist[v] == -1) { dist[v] = dist[u] + 1; q[tail++] = v; }
        }
    }
    printf("%d\n", dist[N]);
    return 0;
}
