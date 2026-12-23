#include <stdio.h>
#include <stdlib.h>

static int *parent;

static int find(int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}

int main(void) {
    int R, C, k;
    if (scanf("%d %d %d", &R, &C, &k) != 3) return 0;
    parent = malloc(R * C * sizeof(int));
    for (int i = 0; i < R * C; i++) parent[i] = i;
    char *land = calloc(R * C, 1);
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int count = 0;
    for (int i = 0; i < k; i++) {
        int r, c;
        if (scanf("%d %d", &r, &c) != 2) break;
        r--; c--;
        int x = r * C + c;
        if (!land[x]) {
            land[x] = 1;
            count++; /* a new island of one cell */
            for (int d = 0; d < 4; d++) {
                int rr = r + dr[d], cc = c + dc[d];
                if (rr < 0 || rr >= R || cc < 0 || cc >= C || !land[rr * C + cc]) continue;
                int a = find(x), b = find(rr * C + cc);
                if (a != b) { parent[a] = b; count--; } /* two islands become one */
            }
        }
        printf(i ? " %d" : "%d", count);
    }
    printf("\n");
    return 0;
}
