#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *h = malloc(sizeof(long long) * n), best = 0;
    for (int k = 0; k < n; k++) scanf("%lld", &h[k]);
    int i = 0, j = n - 1;
    while (i < j) {
        long long low = h[i] < h[j] ? h[i] : h[j];
        if (low * (j - i) > best) best = low * (j - i);
        if (h[i] < h[j]) i++;       /* the shorter wall has no better partner left */
        else j--;
    }
    printf("%lld\n", best);
    free(h);
    return 0;
}
