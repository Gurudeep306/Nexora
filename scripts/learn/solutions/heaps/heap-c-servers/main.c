#include <stdio.h>

/* Two heaps of server indices: free by (weight, index), busy by (free time, weight, index). */
static long long w[200005], freeAt[200005];
static int fh[200005], bh[200005], fn = 0, bn = 0;

static int better_free(int x, int y) { return w[x] != w[y] ? w[x] < w[y] : x < y; }
static int better_busy(int x, int y) { return freeAt[x] != freeAt[y] ? freeAt[x] < freeAt[y] : better_free(x, y); }

static void push(int *h, int *n, int x, int (*better)(int, int)) {
    int i = (*n)++;
    h[i] = x;
    while (i > 0 && better(h[i], h[(i - 1) / 2])) {
        int p = (i - 1) / 2, t = h[i];
        h[i] = h[p]; h[p] = t;
        i = p;
    }
}

static int pop(int *h, int *n, int (*better)(int, int)) {
    int top = h[0];
    h[0] = h[--(*n)];
    for (int i = 0;;) {
        int c = 2 * i + 1;
        if (c >= *n) break;
        if (c + 1 < *n && better(h[c + 1], h[c])) c++;
        if (!better(h[c], h[i])) break;
        int t = h[i]; h[i] = h[c]; h[c] = t;
        i = c;
    }
    return top;
}

static void release(long long time) {
    while (bn && freeAt[bh[0]] <= time) push(fh, &fn, pop(bh, &bn, better_busy), better_free);
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &w[i]); push(fh, &fn, i, better_free); }
    for (int j = 0; j < m; j++) {
        long long d, t = j;
        scanf("%lld", &d);
        release(t);
        if (fn == 0) { t = freeAt[bh[0]]; release(t); }   /* wait for the first server */
        int i = pop(fh, &fn, better_free);
        printf(j ? " %d" : "%d", i);
        freeAt[i] = t + d;                                 /* set before it enters the busy heap */
        push(bh, &bn, i, better_busy);
    }
    printf("\n");
    return 0;
}
