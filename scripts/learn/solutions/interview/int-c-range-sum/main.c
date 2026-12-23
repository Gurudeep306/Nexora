#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *pre = calloc(n + 1, sizeof(long long));
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); pre[i + 1] = pre[i] + x; }
    int q; scanf("%d", &q);
    while (q--) {
        int l, r; scanf("%d %d", &l, &r);
        printf("%lld\n", pre[r + 1] - pre[l]);   /* overs l..r */
    }
    free(pre);
    return 0;
}
