#include <stdio.h>
#include <stdlib.h>

typedef struct { long long s, e; } Ev;
static int byStart(const void *a, const void *b) {
    long long x = ((const Ev *)a)->s, y = ((const Ev *)b)->s;
    return (x > y) - (x < y);
}
static long long h[200005]; static int hn = 0;   /* min-heap of end days */
static void push(long long x) {
    int i = hn++; h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) { long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}
static void pop(void) {
    h[0] = h[--hn]; int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && h[l] < h[m]) m = l;
        if (r < hn && h[r] < h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
}

int main(void) {
    int n;
    scanf("%d", &n);
    Ev *ev = malloc(sizeof(Ev) * n);
    for (int k = 0; k < n; k++) scanf("%lld %lld", &ev[k].s, &ev[k].e);
    qsort(ev, n, sizeof(Ev), byStart);
    long long day = 0; int i = 0, count = 0;
    while (i < n || hn > 0) {
        if (hn == 0 && ev[i].s > day) day = ev[i].s;    /* jump over empty days */
        while (i < n && ev[i].s <= day) push(ev[i++].e);
        while (hn > 0 && h[0] < day) pop();             /* already over */
        if (hn > 0) { pop(); count++; day++; }          /* soonest-ending first */
    }
    printf("%d\n", count);
    return 0;
}
