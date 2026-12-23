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

int n, p = 0, cnt = 0;
long long pre[MAXN], ino[MAXN], out[MAXN];

void build(int lo, int hi) {
    if (lo > hi) return;
    long long root = pre[p++];
    int m = posOf(root, n);
    build(lo, m - 1);
    build(m + 1, hi);
    out[cnt++] = root;
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &pre[i]);
    for (int i = 0; i < n; i++) { scanf("%lld", &ino[i]); byVal[i].v = ino[i]; byVal[i].i = i; }
    qsort(byVal, n, sizeof(Pair), cmpPair);
    build(0, n - 1);
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", out[i]);
    return 0;
}
