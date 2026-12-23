#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *h = calloc(n + 1, sizeof(long long)), *sy = malloc(sizeof(long long) * (n + 1)), best = 0;
    int *sj = malloc(sizeof(int) * (n + 1)), top = 0;
    for (int i = 0; i < n; i++) scanf("%lld", &h[i]);   /* h[n] = 0: a sentinel */
    for (int i = 0; i <= n; i++) {
        int start = i;
        while (top > 0 && sy[top - 1] >= h[i]) {
            top--;
            long long area = sy[top] * (i - sj[top]);   /* widest rectangle of that height */
            if (area > best) best = area;
            start = sj[top];                            /* the new bar reaches back this far */
        }
        sj[top] = start; sy[top] = h[i]; top++;
    }
    printf("%lld\n", best);
    free(h); free(sy); free(sj);
    return 0;
}
