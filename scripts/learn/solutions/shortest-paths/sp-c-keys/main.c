#include <stdio.h>
#include <stdlib.h>
#include <ctype.h>

static char g[35][35];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    int start = 0, keys = 0;
    for (int y = 0; y < r; y++) {
        scanf("%34s", g[y]);
        for (int x = 0; x < c; x++) {
            if (g[y][x] == '@') start = y * c + x;
            if (islower((unsigned char)g[y][x])) keys++;
        }
    }
    int full = (1 << keys) - 1, S = r * c * 64;
    /* state = cell * 64 + mask */
    int *d = malloc(sizeof(int) * S), *q = malloc(sizeof(int) * S), head = 0, tail = 0;
    for (int i = 0; i < S; i++) d[i] = -1;
    d[start * 64] = 0;
    q[tail++] = start * 64;
    int dy[] = {1, -1, 0, 0}, dx[] = {0, 0, 1, -1};
    while (head < tail) {
        int s = q[head++], cell = s / 64, mask = s % 64;
        if (mask == full) { printf("%d\n", d[s]); return 0; }
        int y = cell / c, x = cell % c;
        for (int k = 0; k < 4; k++) {
            int ny = y + dy[k], nx = x + dx[k];
            if (ny < 0 || ny >= r || nx < 0 || nx >= c) continue;
            char ch = g[ny][nx];
            if (ch == '#') continue;
            if (isupper((unsigned char)ch) && !(mask >> (ch - 'A') & 1)) continue; /* locked: no key yet */
            int nm = islower((unsigned char)ch) ? mask | 1 << (ch - 'a') : mask;
            int t = (ny * c + nx) * 64 + nm;
            if (d[t] < 0) { d[t] = d[s] + 1; q[tail++] = t; }
        }
    }
    printf("-1\n");
    return 0;
}
