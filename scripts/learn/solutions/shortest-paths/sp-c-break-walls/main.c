#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

static char g[405][405];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    int src = 0, dst = 0;
    for (int y = 0; y < r; y++) {
        scanf("%404s", g[y]);
        for (int x = 0; x < c; x++) {
            if (g[y][x] == 'S') src = y * c + x;
            if (g[y][x] == 'T') dst = y * c + x;
        }
    }
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    int n = r * c, *d = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) d[i] = INT_MAX;
    int cap = 8 * n + 2, *dq = malloc(sizeof(int) * cap), head = 0, size = 1;
    d[src] = 0;
    dq[0] = src;
    while (size > 0) {
        int i = dq[head];
        head = (head + 1) % cap;
        size--;
        int y = i / c, x = i % c;
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            int j = ny * c + nx, w = g[ny][nx] == '#'; /* entering a wall breaks it */
            if (d[i] + w < d[j]) {
                d[j] = d[i] + w;
                if (w == 0) { head = (head - 1 + cap) % cap; dq[head] = j; }
                else dq[(head + size) % cap] = j;
                size++;
            }
        }
    }
    printf("%d\n", d[dst]);
    return 0;
}
