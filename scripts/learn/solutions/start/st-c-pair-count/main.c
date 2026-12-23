#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    long long *a = malloc(n * sizeof(long long));
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);       /* sort, then two pointers */
    long long count = 0;
    int l = 0, r = n - 1;
    while (l < r) {
        long long s = a[l] + a[r];
        if (s < k) l++;
        else if (s > k) r--;
        else if (a[l] == a[r]) {               /* every value in [l, r] is equal */
            long long m = r - l + 1;
            count += m * (m - 1) / 2;
            break;
        } else {
            long long cl = 1, cr = 1;
            while (l + 1 < r && a[l + 1] == a[l]) { l++; cl++; }
            while (r - 1 > l && a[r - 1] == a[r]) { r--; cr++; }
            count += cl * cr;
            l++;
            r--;
        }
    }
    printf("%lld\n", count);
    free(a);
    return 0;
}
