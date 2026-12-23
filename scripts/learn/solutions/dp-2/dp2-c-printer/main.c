#include <stdio.h>
#include <string.h>

char s[105], u[105];
int D[105][105];

int main(void) {
    scanf("%104s", s);
    int n = 0;
    for (int i = 0; s[i]; i++)
        if (n == 0 || u[n - 1] != s[i]) u[n++] = s[i];     /* squeeze runs */
    for (int i = n - 1; i >= 0; i--) {
        D[i][i] = 1;
        for (int j = i + 1; j < n; j++) {
            int best = D[i][j - 1] + 1;                    /* u[j] gets its own turn */
            for (int k = i; k < j; k++)
                if (u[k] == u[j]) {                        /* stretch u[k]'s turn to j */
                    int v = D[i][k] + (k + 1 <= j - 1 ? D[k + 1][j - 1] : 0);
                    if (v < best) best = v;
                }
            D[i][j] = best;
        }
    }
    printf("%d\n", D[0][n - 1]);
    return 0;
}
