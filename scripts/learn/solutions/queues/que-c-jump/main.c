#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *a = malloc(sizeof(long long) * n), *best = malloc(sizeof(long long) * n);
    int *d = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int h = 0, t = 0;                                 /* indices, best values decreasing */
    for (int i = 0; i < n; i++) {
        if (h < t && d[h] < i - k) h++;               /* out of jumping range */
        best[i] = a[i] + (h < t ? best[d[h]] : 0);
        while (h < t && best[d[t - 1]] <= best[i]) t--;
        d[t++] = i;
    }
    printf("%lld\n", best[n - 1]);
    free(a); free(best); free(d);
    return 0;
}
