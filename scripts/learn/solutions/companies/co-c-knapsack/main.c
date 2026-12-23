#include <stdio.h>

static long long best[20005];

int main(void) {
    int n, W;
    if (scanf("%d %d", &n, &W) != 2) return 0;
    for (int i = 0; i < n; i++) {
        int w; long long v; scanf("%d %lld", &w, &v);
        for (int c = W; c >= w; c--)                     /* downwards: each item at most once */
            if (best[c - w] + v > best[c]) best[c] = best[c - w] + v;   /* skip it, or take it */
    }
    printf("%lld\n", best[W]);
    return 0;
}
