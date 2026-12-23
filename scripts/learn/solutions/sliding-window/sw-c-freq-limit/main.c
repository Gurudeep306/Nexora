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
    int *cnt = calloc(m, sizeof(int)), l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        cnt[a[r]]++;
        while (cnt[a[r]] > k) cnt[a[l++]]--;
        if (r - l + 1 > best) best = r - l + 1;
    }
    printf("%d\n", best);
    return 0;
}
