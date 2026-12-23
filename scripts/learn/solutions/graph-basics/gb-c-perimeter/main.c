#include <stdio.h>

static char g[500][502];
static int R, C;

static int land(int r, int c) { return r >= 0 && r < R && c >= 0 && c < C && g[r][c] == '1'; }

int main(void) {
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%501s", g[r]);
    long long p = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '1') continue;
            /* a side not facing another land cell is part of the outline */
            p += !land(r - 1, c) + !land(r + 1, c) + !land(r, c - 1) + !land(r, c + 1);
        }
    printf("%lld\n", p);
    return 0;
}
