#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int check(int x) {
    if (x == 0) return 0;
    int a = check(L[x]), b = check(R[x]);
    if (a < 0 || b < 0 || abs(a - b) > 1) return -1;
    return 1 + (a > b ? a : b);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    puts(check(1) >= 0 ? "YES" : "NO");
    return 0;
}
