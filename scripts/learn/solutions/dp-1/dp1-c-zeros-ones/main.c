#include <stdio.h>
#include <string.h>

int best[101][101];
char s[16];

int main(void) {
    int n, m0, m1;
    scanf("%d %d %d", &n, &m0, &m1);
    for (int i = 0; i < n; i++) {
        scanf("%15s", s);
        int z = 0, len = strlen(s);
        for (int k = 0; k < len; k++) if (s[k] == '0') z++;
        int o = len - z;
        for (int a = m0; a >= z; a--)               /* both downward: each string once */
            for (int b = m1; b >= o; b--)
                if (best[a - z][b - o] + 1 > best[a][b]) best[a][b] = best[a - z][b - o] + 1;
    }
    printf("%d\n", best[m0][m1]);
    return 0;
}
