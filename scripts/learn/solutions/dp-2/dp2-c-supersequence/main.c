#include <stdio.h>
#include <string.h>

char a[2005], b[2005];
int prv[2005], cur[2005];

int main(void) {
    scanf("%2004s %2004s", a, b);
    int n = strlen(a), m = strlen(b);
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) cur[j] = prv[j - 1] + 1;
            else cur[j] = prv[j] > cur[j - 1] ? prv[j] : cur[j - 1];
        }
        memcpy(prv, cur, sizeof(int) * (m + 1));
    }
    printf("%d\n", n + m - prv[m]);    /* shared letters are written once */
    return 0;
}
