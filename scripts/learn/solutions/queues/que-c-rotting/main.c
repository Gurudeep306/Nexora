#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int r, c;
    scanf("%d %d", &r, &c);
    char *g = malloc((size_t)r * c + 1), *row = malloc(c + 2);
    for (int i = 0; i < r; i++) {
        scanf("%s", row);
        for (int j = 0; j < c; j++) g[i * c + j] = row[j];
    }
    int *q = malloc(sizeof(int) * r * c), *tm = malloc(sizeof(int) * r * c);  /* cells and their minute */
    int h = 0, t = 0, fresh = 0;
    for (int x = 0; x < r * c; x++) {
        if (g[x] == '2') { q[t] = x; tm[t++] = 0; }
        else if (g[x] == '1') fresh++;
    }
    int last = 0, di[] = {1, -1, 0, 0}, dj[] = {0, 0, 1, -1};
    while (h < t) {
        int cell = q[h], m = tm[h++], i = cell / c, j = cell % c;
        last = m;
        for (int k = 0; k < 4; k++) {
            int a = i + di[k], b = j + dj[k];
            if (a >= 0 && a < r && b >= 0 && b < c && g[a * c + b] == '1') {
                g[a * c + b] = '2';                  /* mark when enqueuing */
                fresh--;
                q[t] = a * c + b;
                tm[t++] = m + 1;
            }
        }
    }
    printf("%d\n", fresh ? -1 : last);
    free(g); free(row); free(q); free(tm);
    return 0;
}
