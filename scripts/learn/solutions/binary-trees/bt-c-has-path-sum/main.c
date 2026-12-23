#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int has(int x, long long rest) {
    rest -= val[x];
    if (L[x] == 0 && R[x] == 0) return rest == 0;
    return (L[x] && has(L[x], rest)) || (R[x] && has(R[x], rest));
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    long long k;
    scanf("%lld", &k);
    puts(has(1, k) ? "YES" : "NO");
    return 0;
}
