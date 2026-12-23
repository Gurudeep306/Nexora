#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;   /* scanf skips the blank line of an empty list */
    long long *a = malloc((n + 1) * sizeof *a), *b = malloc((m + 1) * sizeof *b);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = 0; i < m; i++) scanf("%lld", &b[i]);
    int i = 0, j = 0, k = 0;
#define OUT(v) printf(k++ ? " %lld" : "%lld", (v))
    while (i < n && j < m) { if (a[i] <= b[j]) OUT(a[i++]); else OUT(b[j++]); }   /* smaller front first */
    while (i < n) OUT(a[i++]);
    while (j < m) OUT(b[j++]);
    printf("\n");
    free(a); free(b);
    return 0;
}
