#include <stdio.h>
#include <stdlib.h>

/* Boyer-Moore voting with two candidates, then a counting pass */
int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long c1 = 0, c2 = 1; int k1 = 0, k2 = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] == c1) k1++;
        else if (a[i] == c2) k2++;
        else if (k1 == 0) { c1 = a[i]; k1 = 1; }
        else if (k2 == 0) { c2 = a[i]; k2 = 1; }
        else { k1--; k2--; }
    }
    int n1 = 0, n2 = 0;
    for (int i = 0; i < n; i++) { if (a[i] == c1) n1++; else if (a[i] == c2) n2++; }
    long long r[2]; int m = 0;
    if (3LL * n1 > n) r[m++] = c1;
    if (3LL * n2 > n) r[m++] = c2;
    if (m == 2 && r[0] > r[1]) { long long t = r[0]; r[0] = r[1]; r[1] = t; }
    if (m == 0) puts("-1");
    else if (m == 1) printf("%lld\n", r[0]);
    else printf("%lld %lld\n", r[0], r[1]);
    return 0;
}
