#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long best;
    scanf("%lld", &best);
    int pos = 1;
    for (int i = 2; i <= n; i++) {
        long long x;
        scanf("%lld", &x);
        if (x > best) { best = x; pos = i; }   /* strictly larger: ties keep the first */
    }
    printf("%d\n", pos);
    return 0;
}
