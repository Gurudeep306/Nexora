#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int first = 1;

void ser(int x) {
    if (!first) putchar(' ');
    first = 0;
    if (x == 0) { putchar('#'); return; }
    printf("%lld", val[x]);
    ser(L[x]);
    ser(R[x]);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    ser(1);
    putchar('\n');
    return 0;
}
