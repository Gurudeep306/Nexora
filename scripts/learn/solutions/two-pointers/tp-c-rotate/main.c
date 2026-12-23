#include <stdio.h>
#include <stdlib.h>

static void rev(int *a, int i, int j) {
    while (i < j) { int t = a[i]; a[i++] = a[j]; a[j--] = t; }
}

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int r = (int)(k % n);
    rev(a, 0, n - 1);
    rev(a, 0, r - 1);
    rev(a, r, n - 1);
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%d " : "%d\n", a[i]);
    return 0;
}
