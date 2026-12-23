#include <stdio.h>
#include <string.h>

char s[2005];
char P[2005][2005];
int cuts[2005];

int main(void) {
    scanf("%2004s", s);
    int n = strlen(s);
    for (int j = 0; j < n; j++) {
        cuts[j] = j;                                         /* every letter alone */
        for (int i = 0; i <= j; i++)
            if (s[i] == s[j] && (j - i < 2 || P[i + 1][j - 1])) {
                P[i][j] = 1;                                 /* last piece s[i..j] works */
                int v = i == 0 ? 0 : cuts[i - 1] + 1;
                if (v < cuts[j]) cuts[j] = v;
            }
    }
    printf("%d\n", cuts[n - 1]);
    return 0;
}
