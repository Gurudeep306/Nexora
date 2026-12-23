#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    if (n == 1) { printf("0\n"); return 0; }
    long long jumps = 0, end = 0, far = 0;            /* [.., end] is reachable in `jumps` jumps */
    for (int i = 0; i < n - 1; i++) {
        if (i + a[i] > far) far = i + a[i];           /* reachable with one more jump */
        if (i == end) {                               /* this level is used up */
            if (far <= i) { printf("-1\n"); return 0; }
            jumps++; end = far;
            if (end >= n - 1) break;
        }
    }
    printf("%lld\n", jumps);
    free(a);
    return 0;
}
