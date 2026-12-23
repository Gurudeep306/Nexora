#include <stdio.h>
#include <stdlib.h>

static int dist[501][501];
static int qr[250000], qc[250000];

int main(void) {
    int N, r1, c1, r2, c2;
    if (scanf("%d %d %d %d %d", &N, &r1, &c1, &r2, &c2) != 5) return 0;
    for (int r = 0; r <= N; r++)
        for (int c = 0; c <= N; c++) dist[r][c] = -1;
    const int dr[8] = {1, 2, -1, -2, 1, 2, -1, -2};
    const int dc[8] = {2, 1, 2, 1, -2, -1, -2, -1};
    int head = 0, tail = 0;
    dist[r1][c1] = 0;
    qr[tail] = r1;
    qc[tail++] = c1;
    while (head < tail && dist[r2][c2] == -1) {
        int r = qr[head], c = qc[head++];
        for (int k = 0; k < 8; k++) {
            int nr = r + dr[k], nc = c + dc[k];
            if (nr >= 1 && nr <= N && nc >= 1 && nc <= N && dist[nr][nc] == -1) {
                dist[nr][nc] = dist[r][c] + 1;
                qr[tail] = nr;
                qc[tail++] = nc;
            }
        }
    }
    printf("%d\n", dist[r2][c2]);
    return 0;
}
