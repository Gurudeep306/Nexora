#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n; long long d;
    if (scanf("%d %lld", &n, &d) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    long long ans = 0;
    int j = 0;                                           /* start of the group of value x + d */
    for (int i = 0; i < n; ) {
        int e = i;
        while (e < n && a[e] == a[i]) e++;               /* group a[i..e) holds one value x */
        long long c = e - i;
        if (d == 0) ans += c * (c - 1) / 2;              /* pairs inside one group */
        else {
            while (j < n && a[j] < a[i] + d) j++;        /* only moves forward */
            int f = j;
            while (f < n && a[f] == a[i] + d) f++;
            ans += c * (f - j);
        }
        i = e;
    }
    printf("%lld\n", ans);
    free(a);
    return 0;
}
