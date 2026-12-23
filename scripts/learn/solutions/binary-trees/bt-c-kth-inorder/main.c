#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    long long k, seen = 0;
    scanf("%lld", &k);
    int cur = 1;
    while (cur) {
        if (L[cur] == 0) {
            if (++seen == k) { printf("%lld\n", val[cur]); return 0; }
            cur = R[cur];
            continue;
        }
        int pre = L[cur];
        while (R[pre] && R[pre] != cur) pre = R[pre];
        if (R[pre] == 0) {
            R[pre] = cur;  /* thread back to cur */
            cur = L[cur];
        } else {
            R[pre] = 0;  /* left side done: remove the thread */
            if (++seen == k) { printf("%lld\n", val[cur]); return 0; }
            cur = R[cur];
        }
    }
    return 0;
}
