#include <stdio.h>
#include <string.h>

char s[2005], t[2005];
long long ways[2005];

int main(void) {
    const long long MOD = 1000000007LL;
    scanf("%2004s %2004s", s, t);
    int n = strlen(s), m = strlen(t);
    ways[0] = 1;
    for (int i = 0; i < n; i++)
        for (int j = m; j >= 1; j--)               /* downward: this letter is used once */
            if (t[j - 1] == s[i]) ways[j] = (ways[j] + ways[j - 1]) % MOD;
    printf("%lld\n", ways[m]);
    return 0;
}
