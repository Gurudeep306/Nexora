#include <stdio.h>

long long fact(int n) {
    if (n <= 1) return 1;          /* base case */
    return n * fact(n - 1);        /* trust the smaller call */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    printf("%lld\n", fact(n));
    return 0;
}
