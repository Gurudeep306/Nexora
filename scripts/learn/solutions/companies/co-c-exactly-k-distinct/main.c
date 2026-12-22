#include <stdio.h>
#include <stdlib.h>

static int n, *a;

static long long atMost(int m) {                       /* subarrays with at most m different values */
    int *cnt = calloc(n + 1, sizeof(int));
    int left = 0, distinct = 0;
    long long tot = 0;
    for (int right = 0; right < n; right++) {
        if (cnt[a[right]]++ == 0) distinct++;
        while (distinct > m) if (--cnt[a[left++]] == 0) distinct--;
        tot += right - left + 1;                        /* every start in [left, right] */
    }
    free(cnt);
    return tot;
}

int main(void) {
    int k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    printf("%lld\n", atMost(k) - atMost(k - 1));        /* exactly k */
    free(a);
    return 0;
}
