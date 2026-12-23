#include <stdio.h>
#include <stdlib.h>

int main(void) {
    const long long M = 1000000007LL;
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(n * sizeof *a), *out = malloc(n * sizeof *out);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); a[i] = ((a[i] % M) + M) % M; }   /* into [0, M) */
    long long pre = 1;
    for (int i = 0; i < n; i++) { out[i] = pre; pre = pre * a[i] % M; }   /* product to the left */
    long long suf = 1;
    for (int i = n - 1; i >= 0; i--) { out[i] = out[i] * suf % M; suf = suf * a[i] % M; }   /* times the right */
    for (int i = 0; i < n; i++) printf("%lld%c", out[i], i + 1 < n ? ' ' : '\n');
    free(a); free(out);
    return 0;
}
