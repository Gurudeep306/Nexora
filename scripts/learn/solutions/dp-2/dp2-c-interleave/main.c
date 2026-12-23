#include <stdio.h>
#include <string.h>

char a[1005], b[1005], c[2005];
char can[1005];

int main(void) {
    scanf("%1004s %1004s %2004s", a, b, c);
    int n = strlen(a), m = strlen(b);
    if (n + m != (int)strlen(c)) { puts("NO"); return 0; }
    for (int i = 0; i <= n; i++)
        for (int j = 0; j <= m; j++) {
            if (i == 0 && j == 0) { can[0] = 1; continue; }
            int fromA = i > 0 && can[j] && a[i - 1] == c[i + j - 1];       /* row i - 1 */
            int fromB = j > 0 && can[j - 1] && b[j - 1] == c[i + j - 1];   /* row i */
            can[j] = fromA || fromB;
        }
    puts(can[m] ? "YES" : "NO");
    return 0;
}
