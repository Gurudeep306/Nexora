#include <stdio.h>

long long g[300][300], best[300][300];
char path[700];

int main(void) {
    int r, c;
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) scanf("%lld", &g[i][j]);
    for (int i = r - 1; i >= 0; i--)                /* most gold from (i, j) to the corner */
        for (int j = c - 1; j >= 0; j--) {
            long long nxt = 0;
            if (i + 1 < r && j + 1 < c) nxt = best[i + 1][j] > best[i][j + 1] ? best[i + 1][j] : best[i][j + 1];
            else if (i + 1 < r) nxt = best[i + 1][j];
            else if (j + 1 < c) nxt = best[i][j + 1];
            best[i][j] = g[i][j] + nxt;
        }
    int i = 0, j = 0, k = 0;
    while (i != r - 1 || j != c - 1) {              /* prefer D whenever it stays optimal */
        if (i + 1 < r && (j + 1 >= c || best[i + 1][j] >= best[i][j + 1])) { path[k++] = 'D'; i++; }
        else { path[k++] = 'R'; j++; }
    }
    path[k] = 0;
    printf("%lld\n%s\n", best[0][0], path);
    return 0;
}
