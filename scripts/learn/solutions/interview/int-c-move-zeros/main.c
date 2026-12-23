#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(n * sizeof *a);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int w = 0;                                   /* a[0..w-1] = the non-zeros so far */
    for (int i = 0; i < n; i++)
        if (a[i] != 0) a[w++] = a[i];
    while (w < n) a[w++] = 0;
    for (int i = 0; i < n; i++) printf("%lld%c", a[i], i + 1 < n ? ' ' : '\n');
    free(a);
    return 0;
}
