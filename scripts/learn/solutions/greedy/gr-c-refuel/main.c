#include <stdio.h>
#include <stdlib.h>

static long long h[200005]; static int hn = 0;   /* max-heap */
static void push(long long x) {
    int i = hn++; h[i] = x;
    while (i > 0 && h[(i - 1) / 2] < h[i]) { long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2; }
}
static long long pop(void) {
    long long top = h[0]; h[0] = h[--hn]; int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && h[l] > h[m]) m = l;
        if (r < hn && h[r] > h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
    return top;
}

int main(void) {
    long long target, fuel; int n;
    scanf("%lld %lld %d", &target, &fuel, &n);
    long long *pos = malloc(sizeof(long long) * (n + 1)), *add = malloc(sizeof(long long) * (n + 1));
    for (int k = 0; k < n; k++) scanf("%lld %lld", &pos[k], &add[k]);
    int i = 0, stops = 0;
    while (fuel < target) {
        while (i < n && pos[i] <= fuel) { push(add[i]); i++; }
        if (hn == 0) { puts("-1"); return 0; }
        fuel += pop();                         /* stop at the richest one, after the fact */
        stops++;
    }
    printf("%d\n", stops);
    return 0;
}
