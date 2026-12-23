#include <stdio.h>
#include <string.h>

char a[105], b[105], c[105];
int prv[102][102], cur[102][102];

int main(void) {
    scanf("%104s %104s %104s", a, b, c);
    int n = strlen(a), m = strlen(b), r = strlen(c);
    for (int i = 1; i <= n; i++) {
        memset(cur, 0, sizeof cur);
        for (int j = 1; j <= m; j++)
            for (int k = 1; k <= r; k++) {
                if (a[i - 1] == b[j - 1] && b[j - 1] == c[k - 1]) {
                    cur[j][k] = prv[j - 1][k - 1] + 1;              /* all three used */
                    continue;
                }
                int best = prv[j][k];                               /* drop one */
                if (cur[j - 1][k] > best) best = cur[j - 1][k];
                if (cur[j][k - 1] > best) best = cur[j][k - 1];
                cur[j][k] = best;
            }
        memcpy(prv, cur, sizeof prv);
    }
    printf("%d\n", prv[m][r]);
    return 0;
}
