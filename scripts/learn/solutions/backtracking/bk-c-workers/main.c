#include <stdio.h>
#include <stdlib.h>

static int n, k;
static long long best = 0, t[16], load[16];

static int desc(const void* x, const void* y) {
    long long a = *(const long long*)x, b = *(const long long*)y;
    return (a < b) - (a > b);
}

static void go(int i) {
    if (i == n) {
        long long m = 0;
        for (int j = 0; j < k; j++) if (load[j] > m) m = load[j];
        best = m; return;
    }
    for (int j = 0; j < k; j++) {
        if (load[j] + t[i] >= best) continue;     /* bound: cannot beat the best so far */
        int seen = 0;                             /* equal loads are interchangeable */
        for (int q = 0; q < j; q++) if (load[q] == load[j]) { seen = 1; break; }
        if (seen) continue;
        load[j] += t[i];
        go(i + 1);
        load[j] -= t[i];
    }
}

int main(void) {
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) { scanf("%lld", &t[i]); best += t[i]; }
    qsort(t, n, sizeof(long long), desc);         /* biggest first */
    best++;                                       /* just above one worker doing everything */
    go(0);
    printf("%lld\n", best);
    return 0;
}
