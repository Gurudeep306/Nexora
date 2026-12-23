#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int count = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (x % 2 == 0) count++;     /* works for negative x too */
    }
    printf("%d\n", count);
    return 0;
}
