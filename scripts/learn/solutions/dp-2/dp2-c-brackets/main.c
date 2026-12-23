#include <stdio.h>
#include <string.h>

char s[105];
int D[105][105];                      /* pieces s[i..j) */

int main(void) {
    scanf("%104s", s);
    int n = strlen(s);
    for (int i = n - 1; i >= 0; i--)
        for (int j = i + 1; j <= n; j++) {
            int best = 1 + D[i + 1][j];                       /* s[i] gets an inserted partner */
            if (s[i] == '(' || s[i] == '[') {
                char want = s[i] == '(' ? ')' : ']';
                for (int k = i + 1; k < j; k++)
                    if (s[k] == want) {                       /* s[i] matches s[k] */
                        int v = D[i + 1][k] + D[k + 1][j];
                        if (v < best) best = v;
                    }
            }
            D[i][j] = best;
        }
    printf("%d\n", D[0][n]);
    return 0;
}
