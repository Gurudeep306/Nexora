#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int r, c;
    scanf("%d %d", &r, &c);
    int N = r * c, cap = 4 * N + 8;
    char *g = malloc(N + 1), *row = malloc(c + 2);
    for (int i = 0; i < r; i++) {
        scanf("%s", row);
        for (int j = 0; j < c; j++) g[i * c + j] = row[j];
    }
    int *dist = malloc(sizeof(int) * N), *d = malloc(sizeof(int) * cap);   /* circular deque */
    for (int x = 0; x < N; x++) dist[x] = INT_MAX;
    int head = 0, size = 1;
    dist[0] = g[0] == '#';
    d[0] = 0;
    int di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
    while (size > 0) {
        int cell = d[head];
        head = (head + 1) % cap; size--;
        int i = cell / c, j = cell % c;
        for (int k = 0; k < 4; k++) {
            int a = i + di[k], b = j + dj[k];
            if (a < 0 || a >= r || b < 0 || b >= c) continue;
            int nxt = a * c + b, w = g[nxt] == '#';
            if (dist[cell] + w < dist[nxt]) {
                dist[nxt] = dist[cell] + w;
                if (w) d[(head + size) % cap] = nxt;                 /* one more wall: back */
                else { head = (head - 1 + cap) % cap; d[head] = nxt; }   /* free step: front */
                size++;
            }
        }
    }
    printf("%d\n", dist[N - 1]);
    free(g); free(row); free(dist); free(d);
    return 0;
}
