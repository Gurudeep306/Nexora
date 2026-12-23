#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *a = malloc(sizeof(int) * n), *cnt = calloc(k + 1, sizeof(int));
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int have = 0, l = 0, best = n + 1;
    for (int r = 0; r < n; r++) {
        if (a[r] <= k && cnt[a[r]]++ == 0) have++;
        while (have == k) {
            if (r - l + 1 < best) best = r - l + 1;
            if (a[l] <= k && --cnt[a[l]] == 0) have--;
            l++;
        }
    }
    printf("%d\n", best > n ? -1 : best);
    return 0;
}
