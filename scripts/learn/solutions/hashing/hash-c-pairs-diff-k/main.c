#include <stdio.h>
#include <stdlib.h>

/* sort; then walk the distinct values with a second pointer looking for x + k */
int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    long long ans = 0;
    if (k == 0) {
        for (int i = 0; i < n;) { int j = i; while (j < n && a[j] == a[i]) j++; if (j - i >= 2) ans++; i = j; }
    } else {
        int j = 0;
        for (int i = 0; i < n; i++) {
            if (i > 0 && a[i] == a[i - 1]) continue;        /* each distinct x once */
            while (j < n && a[j] < a[i] + k) j++;
            if (j < n && a[j] == a[i] + k) ans++;
        }
    }
    printf("%lld\n", ans);
    return 0;
}
