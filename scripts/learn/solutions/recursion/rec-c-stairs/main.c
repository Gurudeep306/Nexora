#include <stdio.h>
#define MOD 1000000007LL

long long memo[1005];

long long ways(int i) {
    if (i < 0) return 0;
    if (i == 0) return 1;
    if (memo[i] != -1) return memo[i];
    return memo[i] = (ways(i - 1) + ways(i - 2) + ways(i - 3)) % MOD;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < 1005; i++) memo[i] = -1;
    printf("%lld\n", ways(n));
    return 0;
}
