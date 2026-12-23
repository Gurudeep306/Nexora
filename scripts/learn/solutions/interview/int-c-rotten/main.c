#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    int *g = malloc(sizeof(int) * R * C), *q = malloc(sizeof(int) * R * C);
    int head = 0, tail = 0, fresh = 0;
    for (int i = 0; i < R * C; i++) {
        scanf("%d", &g[i]);
        if (g[i] == 2) q[tail++] = i;               /* every spoilt mango starts at once */
        else if (g[i] == 1) fresh++;
    }
    int minute = 0, dr[] = {1, -1, 0, 0}, dc[] = {0, 0, 1, -1};
    while (head < tail && fresh > 0) {
        minute++;                                    /* one layer = one minute */
        int end = tail;
        while (head < end) {
            int cell = q[head++], r = cell / C, c = cell % C;
            for (int d = 0; d < 4; d++) {
                int x = r + dr[d], y = c + dc[d];
                if (x >= 0 && x < R && y >= 0 && y < C && g[x * C + y] == 1) {
                    g[x * C + y] = 2; fresh--; q[tail++] = x * C + y;
                }
            }
        }
    }
    printf("%d\n", fresh == 0 ? minute : -1);
    free(g); free(q);
    return 0;
}
