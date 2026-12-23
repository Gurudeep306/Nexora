#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int na[MAXN], nb[MAXN];
unsigned long long sa[MAXN], sb[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    int *cur = na, *nxt = nb;
    unsigned long long *cs = sa, *ns = sb;
    int curLen = 1;
    cur[0] = 1;
    cs[0] = 0;
    unsigned long long best = 0;
    while (curLen > 0) {
        unsigned long long first = cs[0];
        unsigned long long w = cs[curLen - 1] - first + 1;
        if (w > best) best = w;
        int nxtLen = 0;
        for (int i = 0; i < curLen; i++) {
            int x = cur[i];
            unsigned long long s = cs[i] - first;
            if (L[x]) { nxt[nxtLen] = L[x]; ns[nxtLen++] = 2 * s; }
            if (R[x]) { nxt[nxtLen] = R[x]; ns[nxtLen++] = 2 * s + 1; }
        }
        int *t = cur; cur = nxt; nxt = t;
        unsigned long long *u = cs; cs = ns; ns = u;
        curLen = nxtLen;
    }
    printf("%llu\n", best);
    return 0;
}
