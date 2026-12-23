#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005
/* value -> position, by binary search over (value, position) pairs sorted by value */
typedef struct { long long v; int i; } Pair;
Pair byVal[MAXN];

int cmpPair(const void *a, const void *b) {
    long long x = ((const Pair *)a)->v, y = ((const Pair *)b)->v;
    return (x > y) - (x < y);
}

int posOf(long long v, int n) {
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (byVal[mid].v < v) lo = mid + 1; else hi = mid;
    }
    return byVal[lo].i;
}

int n, cnt = 0;
long long pre[MAXN], post[MAXN], out[MAXN];

void build(int a, int b, int c) {
    if (a > b) return;
    if (a == b) { out[cnt++] = pre[a]; return; }
    int k = posOf(pre[a + 1], n) - c + 1;
    build(a + 1, a + k, c);
    out[cnt++] = pre[a];
    build(a + k + 1, b, c + k);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &pre[i]);
    for (int i = 0; i < n; i++) { scanf("%lld", &post[i]); byVal[i].v = post[i]; byVal[i].i = i; }
    qsort(byVal, n, sizeof(Pair), cmpPair);
    build(0, n - 1, 0);
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", out[i]);
    return 0;
}
