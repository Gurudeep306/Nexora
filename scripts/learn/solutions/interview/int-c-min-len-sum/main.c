#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n; long long S;
    if (scanf("%d %lld", &n, &S) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n), tot = 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int left = 0, best = n + 1;
    for (int r = 0; r < n; r++) {
        tot += a[r];                               /* widen on the right */
        while (tot >= S) {                         /* still enough: try narrower */
            if (r - left + 1 < best) best = r - left + 1;
            tot -= a[left++];
        }
    }
    printf("%d\n", best <= n ? best : 0);
    free(a);
    return 0;
}
