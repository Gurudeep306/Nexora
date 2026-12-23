#include <stdio.h>
#include <string.h>

char s[1005];
long long below[1005], cur[1005];

int main(void) {
    const long long MOD = 1000000007LL;
    scanf("%1004s", s);
    int n = strlen(s);
    for (int i = n - 1; i >= 0; i--) {
        memset(cur, 0, sizeof cur);
        cur[i] = 1;
        for (int j = i + 1; j < n; j++) {
            long long inner = j - 1 >= i + 1 ? below[j - 1] : 0;
            long long v = below[j] + cur[j - 1] - inner;           /* avoid i, or avoid j */
            if (s[i] == s[j]) v += inner + 1;                      /* use both ends */
            cur[j] = ((v % MOD) + MOD) % MOD;
        }
        memcpy(below, cur, sizeof cur);
    }
    printf("%lld\n", below[n - 1]);
    return 0;
}
