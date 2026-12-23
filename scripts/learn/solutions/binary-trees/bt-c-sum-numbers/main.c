#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

#define MOD 1000000007LL
long long total = 0;

void walk(int x, long long num) {
    num = (num * 10 + val[x]) % MOD;
    if (L[x] == 0 && R[x] == 0) { total = (total + num) % MOD; return; }
    if (L[x]) walk(L[x], num);
    if (R[x]) walk(R[x], num);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    walk(1, 0);
    printf("%lld\n", total);
    return 0;
}
