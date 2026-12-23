#include <stdio.h>

int main(void) {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long a, b;              /* 64-bit before multiplying */
        scanf("%lld %lld", &a, &b);
        printf("%lld\n", a * b);
    }
    return 0;
}
