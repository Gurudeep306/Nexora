#include <stdio.h>

static char s[100005];

int main(void) {
    if (scanf("%100004s", s) != 1) return 0;
    const long long MOD = 1000000007LL;
    long long prev2 = 1, prev1 = s[0] != '0';          /* empty prefix, first digit */
    for (int i = 1; s[i]; i++) {
        long long cur = 0;
        if (s[i] != '0') cur += prev1;                                   /* last digit alone */
        if (s[i - 1] == '1' || (s[i - 1] == '2' && s[i] <= '6')) cur += prev2;   /* last two: 10..26 */
        prev2 = prev1; prev1 = cur % MOD;
    }
    printf("%lld\n", prev1);
    return 0;
}
