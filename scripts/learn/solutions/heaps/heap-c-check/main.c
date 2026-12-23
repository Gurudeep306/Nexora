#include <stdio.h>

static long long a[200005];

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int i = 1; i < n; i++)
        if (a[i] < a[(i - 1) / 2]) {           /* smaller than its parent */
            printf("NO %d\n", i);
            return 0;
        }
    printf("YES\n");
    return 0;
}
