#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int mirror(int a, int b) {
    if (a == 0 || b == 0) return a == b;
    if (val[a] != val[b]) return 0;
    return mirror(L[a], R[b]) && mirror(R[a], L[b]);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    puts(mirror(L[1], R[1]) ? "YES" : "NO");
    return 0;
}
