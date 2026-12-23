#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *a = malloc(sizeof(long long) * n), *best = malloc(sizeof(long long) * n);
    int *d = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int h = 0, t = 0;                                /* indices, best values decreasing */
    long long ans = LLONG_MIN;
    for (int i = 0; i < n; i++) {
        if (h < t && d[h] < i - k) h++;
        long long prev = h < t && best[d[h]] > 0 ? best[d[h]] : 0;   /* extend, or start fresh */
        best[i] = a[i] + prev;
        while (h < t && best[d[t - 1]] <= best[i]) t--;
        d[t++] = i;
        if (best[i] > ans) ans = best[i];
    }
    printf("%lld\n", ans);
    free(a); free(best); free(d);
    return 0;
}
