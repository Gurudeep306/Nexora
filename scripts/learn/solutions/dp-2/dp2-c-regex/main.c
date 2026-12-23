#include <stdio.h>
#include <string.h>

char t[1005], p[1005];
char M[1002][1002];

int main(void) {
    scanf("%1004s %1004s", t, p);
    int n = strlen(t), m = strlen(p);
    M[0][0] = 1;
    for (int i = 1; i <= m; i++) {
        char c = p[i - 1];
        if (c == '*') {
            char x = p[i - 2];
            for (int j = 0; j <= n; j++)
                M[i][j] = M[i - 2][j]                                        /* x* matches nothing */
                       || (j > 0 && (x == '.' || x == t[j - 1]) && M[i][j - 1]); /* one more x */
        } else {
            for (int j = 1; j <= n; j++)
                M[i][j] = (c == '.' || c == t[j - 1]) && M[i - 1][j - 1];
        }
    }
    puts(M[m][n] ? "YES" : "NO");
    return 0;
}
