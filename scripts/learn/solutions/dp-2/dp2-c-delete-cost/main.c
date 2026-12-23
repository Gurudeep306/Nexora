#include <stdio.h>
#include <string.h>

char a[2005], b[2005];
long long prv[2005], cur[2005];

int main(void) {
    scanf("%2004s %2004s", a, b);
    int n = strlen(a), m = strlen(b);
    long long total = 0;
    for (int i = 0; i < n; i++) total += a[i] - 'a' + 1;
    for (int j = 0; j < m; j++) total += b[j] - 'a' + 1;
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) cur[j] = prv[j - 1] + (a[i - 1] - 'a' + 1);   /* keep it */
            else cur[j] = prv[j] > cur[j - 1] ? prv[j] : cur[j - 1];
        }
        memcpy(prv, cur, sizeof(long long) * (m + 1));
    }
    printf("%lld\n", total - 2 * prv[m]);
    return 0;
}
