#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 200005

/* node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root */
int n;
long long val[MAXN];
int L[MAXN], R[MAXN];

typedef struct { int c, r; long long v; } Item;
Item items[MAXN];
int qx[MAXN], qc[MAXN], qr[MAXN];

int cmp(const void *pa, const void *pb) {
    const Item *a = pa, *b = pb;
    if (a->c != b->c) return a->c < b->c ? -1 : 1;
    if (a->r != b->r) return a->r < b->r ? -1 : 1;
    return (a->v > b->v) - (a->v < b->v);
}

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++) scanf("%lld %d %d", &val[i], &L[i], &R[i]);
    int head = 0, tail = 0;
    qx[tail] = 1; qc[tail] = 0; qr[tail++] = 0;
    while (head < tail) {
        int x = qx[head], c = qc[head], r = qr[head];
        items[head].c = c; items[head].r = r; items[head].v = val[x];
        head++;
        if (L[x]) { qx[tail] = L[x]; qc[tail] = c - 1; qr[tail++] = r + 1; }
        if (R[x]) { qx[tail] = R[x]; qc[tail] = c + 1; qr[tail++] = r + 1; }
    }
    qsort(items, n, sizeof(Item), cmp);
    for (int i = 0; i < n; i++) {
        int newLine = i + 1 == n || items[i + 1].c != items[i].c;
        printf(newLine ? "%lld\n" : "%lld ", items[i].v);
    }
    return 0;
}
