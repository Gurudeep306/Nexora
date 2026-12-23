#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define B 100003                         /* a prime number of buckets */
#define MAXN 200005
static int head[B];                      /* chains of nodes; 0 = empty */
static int nxt[MAXN], nn = 0;
static long long key[MAXN], val[MAXN];

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    char op[8];
    while (q--) {
        long long k; scanf("%7s %lld", op, &k);
        int h = (int)(k % B);
        int prev = 0, x = head[h];
        while (x && key[x] != k) { prev = x; x = nxt[x]; }
        if (op[0] == 'p') {
            long long v; scanf("%lld", &v);
            if (x) val[x] = v;
            else { x = ++nn; key[x] = k; val[x] = v; nxt[x] = head[h]; head[h] = x; }   /* chain at the head */
        } else if (op[0] == 'g') {
            printf("%lld\n", x ? val[x] : -1LL);
            printed = 1;
        } else if (x) {
            if (prev) nxt[prev] = nxt[x]; else head[h] = nxt[x];    /* unlink it */
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
