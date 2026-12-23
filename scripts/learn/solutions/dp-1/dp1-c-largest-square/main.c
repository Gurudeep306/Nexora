#include <stdio.h>

int row[502];
char s[512];

int main(void) {
    int r, c, best = 0;
    scanf("%d %d", &r, &c);
    for (int i = 0; i < r; i++) {
        scanf("%511s", s);
        int diag = 0;                               /* old row[j - 1]: the cell up-left */
        for (int j = 1; j <= c; j++) {
            int up = row[j];
            if (s[j - 1] == '1') {
                int m = row[j] < row[j - 1] ? row[j] : row[j - 1];
                if (diag < m) m = diag;
                row[j] = m + 1;
            } else row[j] = 0;
            diag = up;
            if (row[j] > best) best = row[j];
        }
    }
    printf("%d\n", best);
    return 0;
}
