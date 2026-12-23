#include <stdio.h>
#include <string.h>

char s[100005];
long long ways[100005];

int main(void) {
    const long long MOD = 1000000007LL;
    long long k;
    scanf("%100004s %lld", s, &k);
    int n = strlen(s), D = 0;
    for (long long x = k; x > 0; x /= 10) D++;
    ways[n] = 1;                                     /* nothing left: one way */
    for (int i = n - 1; i >= 0; i--) {
        if (s[i] == '0') { ways[i] = 0; continue; }  /* no leading zeros */
        long long val = 0, total = 0;
        for (int j = i; j < n && j < i + D; j++) {   /* first number s[i..j] */
            val = val * 10 + (s[j] - '0');
            if (val > k) break;
            total += ways[j + 1];
        }
        ways[i] = total % MOD;
    }
    printf("%lld\n", ways[0]);
    return 0;
}
