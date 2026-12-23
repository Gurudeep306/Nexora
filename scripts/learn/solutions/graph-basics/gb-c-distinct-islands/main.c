#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char g[500][502];
static int st[250000];
static int cells[250000]; /* every island's sorted offsets, one after another */
static int shapeStart[125001], shapeLen[125001], order[125001];

static int cmpInt(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

static int cmpShape(const void *a, const void *b) {
    int i = *(const int *)a, j = *(const int *)b;
    if (shapeLen[i] != shapeLen[j]) return shapeLen[i] - shapeLen[j];
    return memcmp(cells + shapeStart[i], cells + shapeStart[j], sizeof(int) * shapeLen[i]);
}

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    for (int r = 0; r < R; r++) scanf("%501s", g[r]);
    const int dr[4] = {-1, 1, 0, 0}, dc[4] = {0, 0, -1, 1};
    int used = 0, k = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != '1') continue;
            int top = 0;
            g[r][c] = '0';
            st[top++] = r * C + c;
            shapeStart[k] = used;
            while (top > 0) {
                int cur = st[--top], y = cur / C, x = cur % C;
                cells[used++] = (y - r) * 1000 + (x - c + 500); /* offset from the island's first cell */
                for (int d = 0; d < 4; d++) {
                    int ny = y + dr[d], nx = x + dc[d];
                    if (ny >= 0 && ny < R && nx >= 0 && nx < C && g[ny][nx] == '1') {
                        g[ny][nx] = '0';
                        st[top++] = ny * C + nx;
                    }
                }
            }
            shapeLen[k] = used - shapeStart[k];
            qsort(cells + shapeStart[k], shapeLen[k], sizeof(int), cmpInt); /* independent of flood order */
            order[k] = k;
            k++;
        }
    qsort(order, k, sizeof(int), cmpShape); /* equal shapes end up side by side */
    int distinct = 0;
    for (int i = 0; i < k; i++)
        if (i == 0 || cmpShape(&order[i - 1], &order[i]) != 0) distinct++;
    printf("%d\n", distinct);
    return 0;
}
