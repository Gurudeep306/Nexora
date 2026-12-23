#include <stdio.h>
#include <string.h>
#define MOD 1000000007LL

char s[2005];
int n;
long long memo[2005];

long long ways(int i) {
    if (i == n) return 1;                         /* read everything: one decoding */
    if (s[i] == '0') return 0;                    /* no code starts with 0 */
    if (memo[i] != -1) return memo[i];
    long long w = ways(i + 1);                    /* one digit */
    if (i + 1 < n && (s[i] - '0') * 10 + (s[i + 1] - '0') <= 26) w += ways(i + 2);   /* two digits */
    return memo[i] = w % MOD;
}

int main(void) {
    if (scanf("%2004s", s) != 1) return 0;
    n = strlen(s);
    for (int i = 0; i < n; i++) memo[i] = -1;
    printf("%lld\n", ways(0));
    return 0;
}
