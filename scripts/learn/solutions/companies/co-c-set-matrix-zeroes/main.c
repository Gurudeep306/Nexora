#include <stdio.h>

static int g[200][200];

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) scanf("%d", &g[i][j]);
    int row0 = 0, col0 = 0;
    for (int j = 0; j < c; j++) if (g[0][j] == 0) row0 = 1;
    for (int i = 0; i < r; i++) if (g[i][0] == 0) col0 = 1;
    for (int i = 1; i < r; i++) for (int j = 1; j < c; j++)
        if (g[i][j] == 0) { g[i][0] = 0; g[0][j] = 0; }       /* marks in the first row and column */
    for (int i = 1; i < r; i++) for (int j = 1; j < c; j++)
        if (g[i][0] == 0 || g[0][j] == 0) g[i][j] = 0;
    if (row0) for (int j = 0; j < c; j++) g[0][j] = 0;        /* the first row and column last */
    if (col0) for (int i = 0; i < r; i++) g[i][0] = 0;
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) printf(j + 1 < c ? "%d " : "%d\n", g[i][j]);
    return 0;
}
