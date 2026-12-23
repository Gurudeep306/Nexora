#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *h = malloc(sizeof(int) * n), *out = calloc(n, sizeof(int));
    for (int k = 0; k < n; k++) scanf("%d", &h[k]);
    int i = 0, j = n - 1, lmax = 0, rmax = 0;
    while (i < j) {
        if (h[i] < h[j]) { if (h[i] > lmax) lmax = h[i]; out[i] = lmax - h[i]; i++; }
        else { if (h[j] > rmax) rmax = h[j]; out[j] = rmax - h[j]; j--; }
    }
    for (int k = 0; k < n; k++) printf(k + 1 < n ? "%d " : "%d\n", out[k]);
    return 0;
}
