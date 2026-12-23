#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int bufA[MAXN], bufB[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    int *cur = bufA, *nxt = bufB;
    int curLen = 1, level = 0;
    cur[0] = 1;

    while (curLen > 0) {
        level++;
        for (int i = 0; i < curLen; i++) {
            int x = level % 2 == 1 ? cur[i] : cur[curLen - 1 - i];
            printf(i + 1 < curLen ? "%lld " : "%lld\n", val[x]);
        }
        int nxtLen = 0;
        for (int i = 0; i < curLen; i++) {
            int x = cur[i];
            if (L[x]) nxt[nxtLen++] = L[x];
            if (R[x]) nxt[nxtLen++] = R[x];
        }
        int *t = cur; cur = nxt; nxt = t;
        curLen = nxtLen;
    }
    return 0;
}
