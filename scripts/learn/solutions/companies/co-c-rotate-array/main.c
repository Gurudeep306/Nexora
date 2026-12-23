#include <stdio.h>
#include <stdlib.h>

static void rev(long long *a, int i, int j) { for (j--; i < j; i++, j--) { long long t = a[i]; a[i] = a[j]; a[j] = t; } }

int main(void) {
    int n; long long kk;
    if (scanf("%d %lld", &n, &kk) != 2) return 0;
    int k = (int)(kk % n);                              /* n rotations change nothing */
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    rev(a, 0, n); rev(a, 0, k); rev(a, k, n);           /* B^R A^R -> B A^R -> B A */
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", a[i]);
    printf("\n");
    free(a);
    return 0;
}
