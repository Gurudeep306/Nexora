#include <stdio.h>
#include <string.h>

char a[2005], b[2005];
int prv[2005], cur[2005];

int main(void) {
    scanf("%2004s %2004s", a, b);
    int n = strlen(a), m = strlen(b), best = 0;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            cur[j] = a[i - 1] == b[j - 1] ? prv[j - 1] + 1 : 0;   /* extend or break the run */
            if (cur[j] > best) best = cur[j];
        }
        memcpy(prv, cur, sizeof(int) * (m + 1));
    }
    printf("%d\n", best);
    return 0;
}
