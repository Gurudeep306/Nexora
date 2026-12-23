#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    long long total = 0;
    for (int b = 0; b < 31; b++) {
        long long c = 0;
        for (int i = 0; i < n; i++) c += a[i] >> b & 1;
        total += c * (n - c);
    }
    printf("%lld\n", total);
    free(a);
    return 0;
}
