#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    printf("%lld", s);
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];
        printf(" %lld", s);
    }
    printf("\n");
    return 0;
}
