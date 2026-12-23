#include <stdio.h>
#include <stdlib.h>

static int mx(int x, int y) { return x > y ? x : y; }

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int size = 1;
    while (size < n) size *= 2;
    int *t = calloc(2 * size, sizeof *t);         /* maximum free rooms in each node's range */
    for (int i = 0; i < n; i++) scanf("%d", &t[size + i]);
    for (int v = size - 1; v > 0; v--) t[v] = mx(t[2 * v], t[2 * v + 1]);
    for (int j = 0; j < m; j++) {
        int r, got = 0;
        scanf("%d", &r);
        if (t[1] >= r) {
            int v = 1;
            while (v < size) v = t[2 * v] >= r ? 2 * v : 2 * v + 1;   /* leftmost child that fits */
            got = v - size + 1;
            t[v] -= r;
            for (v /= 2; v > 0; v /= 2) t[v] = mx(t[2 * v], t[2 * v + 1]);
        }
        printf("%d%c", got, j + 1 < m ? ' ' : '\n');
    }
    free(t);
    return 0;
}
