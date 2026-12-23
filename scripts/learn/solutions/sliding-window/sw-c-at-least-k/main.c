#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) { int a = *(const int *)x, b = *(const int *)y; return (a > b) - (a < b); }

static int find(const int *s, int m, int x) {
    int lo = 0, hi = m - 1;
    while (lo < hi) { int mid = (lo + hi) / 2; if (s[mid] < x) lo = mid + 1; else hi = mid; }
    return lo;
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *a = malloc(sizeof(int) * n), *s = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); s[i] = a[i]; }
    qsort(s, n, sizeof(int), cmp);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i];
    for (int i = 0; i < n; i++) a[i] = find(s, m, a[i]);
    long long total = (long long)n * (n + 1) / 2, few = 0;
    if (k > 1) {
        int *cnt = calloc(m, sizeof(int)), distinct = 0, l = 0;
        for (int r = 0; r < n; r++) {
            if (cnt[a[r]]++ == 0) distinct++;
            while (distinct > k - 1) if (--cnt[a[l++]] == 0) distinct--;
            few += r - l + 1;
        }
    }
    printf("%lld\n", total - few);
    return 0;
}
