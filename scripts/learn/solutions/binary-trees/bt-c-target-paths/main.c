#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

long long path[64];
int len = 0, count = 0;
char *outBuf;
size_t outLen = 0;

void walk(int x, long long rest) {
    path[len++] = val[x];
    rest -= val[x];
    if (L[x] == 0 && R[x] == 0 && rest == 0) {
        count++;
        for (int i = 0; i < len; i++)
            outLen += sprintf(outBuf + outLen, i + 1 < len ? "%lld " : "%lld\n", path[i]);
    }
    if (L[x]) walk(L[x], rest);
    if (R[x]) walk(R[x], rest);
    len--;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    long long k;
    scanf("%lld", &k);
    outBuf = malloc(8u << 20);  /* at most 5000 leaves * 31 values * 6 chars */
    outBuf[0] = 0;
    walk(1, k);
    printf("%d\n%s", count, outBuf);
    return 0;
}
