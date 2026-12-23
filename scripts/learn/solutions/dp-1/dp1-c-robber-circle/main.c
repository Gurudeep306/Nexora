#include <stdio.h>
#include <stdlib.h>

long long line(const long long *a, int from, int to) {   /* houses from .. to - 1 */
    long long prev2 = 0, prev1 = 0;
    for (int i = from; i < to; i++) {
        long long take = prev2 + a[i];
        long long cur = take > prev1 ? take : prev1;
        prev2 = prev1; prev1 = cur;
    }
    return prev1;
}

int main(void) {
    int n;
    scanf("%d", &n);
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    if (n == 1) { printf("%lld\n", a[0]); return 0; }
    long long x = line(a, 1, n), y = line(a, 0, n - 1);  /* leave out first, or last */
    printf("%lld\n", x > y ? x : y);
    free(a);
    return 0;
}
