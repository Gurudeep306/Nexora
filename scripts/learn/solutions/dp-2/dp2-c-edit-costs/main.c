#include <stdio.h>
#include <string.h>

char a[2005], b[2005];
long long prv[2005], cur[2005];

int main(void) {
    long long I, D, R;
    scanf("%lld %lld %lld %2004s %2004s", &I, &D, &R, a, b);
    int n = strlen(a), m = strlen(b);
    for (int j = 0; j <= m; j++) prv[j] = j * I;
    for (int i = 1; i <= n; i++) {
        cur[0] = i * D;
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) { cur[j] = prv[j - 1]; continue; }
            long long best = prv[j] + D;
            if (cur[j - 1] + I < best) best = cur[j - 1] + I;
            if (prv[j - 1] + R < best) best = prv[j - 1] + R;
            cur[j] = best;
        }
        memcpy(prv, cur, sizeof(long long) * (m + 1));
    }
    printf("%lld\n", prv[m]);
    return 0;
}
