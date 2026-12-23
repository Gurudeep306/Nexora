#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long MOD = 1000000007LL;
    int n;
    scanf("%d", &n);
    long long *f = malloc(sizeof(long long) * (n + 3));
    f[0] = 1; f[1] = 1; f[2] = 2;
    for (int i = 3; i <= n; i++) f[i] = (2 * f[i - 1] + f[i - 3]) % MOD;
    printf("%lld\n", f[n]);
    free(f);
    return 0;
}
