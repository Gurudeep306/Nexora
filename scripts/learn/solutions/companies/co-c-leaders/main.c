#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *lead = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long best = LLONG_MIN;                        /* maximum of everything to the right */
    int m = 0;
    for (int i = n - 1; i >= 0; i--) if (a[i] > best) { lead[m++] = a[i]; best = a[i]; }
    for (int k = m - 1; k >= 0; k--) printf(k == m - 1 ? "%lld" : " %lld", lead[k]);   /* original order */
    printf("\n");
    free(a); free(lead);
    return 0;
}
