#include <stdio.h>

static long long a[200005];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (long long start = 0, w = 1; start < n; start += w, w *= 2) {   /* row widths 1, 2, 4, … */
        for (long long i = start; i < n && i < start + w; i++)
            printf(i > start ? " %lld" : "%lld", a[i]);
        printf("\n");
    }
    return 0;
}
