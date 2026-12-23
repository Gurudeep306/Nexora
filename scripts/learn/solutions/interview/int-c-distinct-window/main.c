#include <stdio.h>
#include <stdlib.h>

/* C has no hash map: compress the dish numbers to 0..m-1 by sorting, then count in an array. */
static int cmp(const void *x, const void *y) {
    int a = *(const int *)x, b = *(const int *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *a = malloc(sizeof(int) * n), *s = malloc(sizeof(int) * n), *cnt = calloc(n, sizeof(int));
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); s[i] = a[i]; }
    qsort(s, n, sizeof(int), cmp);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || s[i] != s[i - 1]) s[m++] = s[i];
    for (int i = 0; i < n; i++) {                  /* a[i] -> its rank */
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (s[mid] < a[i]) lo = mid + 1; else hi = mid; }
        a[i] = lo;
    }
    int distinct = 0;
    for (int i = 0; i < k; i++) if (cnt[a[i]]++ == 0) distinct++;
    printf("%d", distinct);
    for (int i = k; i < n; i++) {
        if (cnt[a[i]]++ == 0) distinct++;          /* the new day enters */
        if (--cnt[a[i - k]] == 0) distinct--;      /* the old day leaves */
        printf(" %d", distinct);
    }
    printf("\n");
    free(a); free(s); free(cnt);
    return 0;
}
