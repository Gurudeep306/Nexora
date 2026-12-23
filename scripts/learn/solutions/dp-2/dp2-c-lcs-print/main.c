#include <stdio.h>
#include <string.h>

char a[1005], b[1005];
short S[1002][1002];                 /* LCS of a[i..], b[j..] */
int na[1002][26], nb[1002][26];

static void nexts(const char *x, int n, int nx[][26]) {
    for (int c = 0; c < 26; c++) nx[n][c] = -1;
    for (int i = n - 1; i >= 0; i--) {
        memcpy(nx[i], nx[i + 1], sizeof nx[i]);
        nx[i][x[i] - 'a'] = i;
    }
}

int main(void) {
    scanf("%1004s %1004s", a, b);
    int n = strlen(a), m = strlen(b);
    for (int i = n - 1; i >= 0; i--)
        for (int j = m - 1; j >= 0; j--)
            if (a[i] == b[j]) S[i][j] = S[i + 1][j + 1] + 1;
            else S[i][j] = S[i + 1][j] > S[i][j + 1] ? S[i + 1][j] : S[i][j + 1];
    nexts(a, n, na);
    nexts(b, m, nb);
    int i = 0, j = 0, need = S[0][0];
    char out[1005];
    int len = 0;
    while (need > 0)
        for (int c = 0; c < 26; c++) {
            int p = na[i][c], q = nb[j][c];
            if (p >= 0 && q >= 0 && S[p + 1][q + 1] == need - 1) {   /* c can come next */
                out[len++] = 'a' + c;
                i = p + 1; j = q + 1; need--;
                break;
            }
        }
    out[len] = 0;
    printf("%s\n", out);
    return 0;
}
