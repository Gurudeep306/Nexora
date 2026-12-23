#include <stdio.h>
#include <stdlib.h>

static long long *a, *cnt;
static int *idx, *tmp;

static void solve(int lo, int hi) {
    if (lo >= hi) return;
    int mid = (lo + hi) / 2;
    solve(lo, mid);
    solve(mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (a[idx[i]] <= a[idx[j]]) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
        else tmp[k++] = idx[j++];
    }
    while (i <= mid) { cnt[idx[i]] += j - (mid + 1); tmp[k++] = idx[i++]; }
    while (j <= hi) tmp[k++] = idx[j++];
    for (k = lo; k <= hi; k++) idx[k] = tmp[k];
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    a = malloc(sizeof(long long) * n);
    cnt = calloc(n, sizeof(long long));
    idx = malloc(sizeof(int) * n);
    tmp = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); idx[i] = i; }
    solve(0, n - 1);
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", cnt[i]);
    printf("\n");
    return 0;
}
