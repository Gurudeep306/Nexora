#include <stdio.h>
#include <stdlib.h>

static long long at_most(const int *a, int n, long long g) {
    if (g < 0) return 0;
    long long s = 0, count = 0;
    int l = 0;
    for (int r = 0; r < n; r++) {
        s += a[r];
        while (s > g) s -= a[l++];
        count += r - l + 1;
    }
    return count;
}

int main(void) {
    int n;
    long long g;
    if (scanf("%d %lld", &n, &g) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    printf("%lld\n", at_most(a, n, g) - at_most(a, n, g - 1));
    return 0;
}
