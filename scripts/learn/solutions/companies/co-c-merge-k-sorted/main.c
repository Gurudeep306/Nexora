#include <stdio.h>
#include <stdlib.h>

static long long **L;
static int *len, *pos, *h, sz;

static long long key(int i) { return L[i][pos[i]]; }
static void swap(int a, int b) { int t = h[a]; h[a] = h[b]; h[b] = t; }
static void up(int i) { while (i > 0 && key(h[(i - 1) / 2]) > key(h[i])) { swap(i, (i - 1) / 2); i = (i - 1) / 2; } }
static void down(int i) {
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < sz && key(h[l]) < key(h[m])) m = l;
        if (r < sz && key(h[r]) < key(h[m])) m = r;
        if (m == i) return;
        swap(i, m); i = m;
    }
}

int main(void) {
    int k;
    if (scanf("%d", &k) != 1) return 0;
    L = malloc(sizeof(long long *) * k);
    len = malloc(sizeof(int) * k); pos = calloc(k, sizeof(int)); h = malloc(sizeof(int) * k);
    for (int i = 0; i < k; i++) {
        scanf("%d", &len[i]);
        L[i] = malloc(sizeof(long long) * len[i]);
        for (int j = 0; j < len[i]; j++) scanf("%lld", &L[i][j]);
        h[sz++] = i; up(sz - 1);                         /* min-heap of lists by their head */
    }
    int first = 1;
    while (sz > 0) {
        int i = h[0];                                    /* the list with the smallest head */
        printf(first ? "%lld" : " %lld", L[i][pos[i]]); first = 0;
        if (++pos[i] < len[i]) down(0);                  /* its next value takes its place */
        else { h[0] = h[--sz]; if (sz) down(0); }
    }
    printf("\n");
    return 0;
}
