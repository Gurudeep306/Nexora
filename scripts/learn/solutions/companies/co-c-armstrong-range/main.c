#include <stdio.h>

static int armstrong(long long n) {
    int k = 0;
    for (long long m = n; m > 0; m /= 10) k++;
    long long sum = 0;
    for (long long m = n; m > 0; m /= 10) {
        long long d = m % 10, p = 1;
        for (int i = 0; i < k; i++) p *= d;
        sum += p;
    }
    return sum == n;
}

int main(void) {
    long long a, b;
    if (scanf("%lld %lld", &a, &b) != 2) return 0;
    int any = 0;
    for (long long x = a; x <= b; x++)
        if (armstrong(x)) { printf(any ? " %lld" : "%lld", x); any = 1; }
    printf(any ? "\n" : "-1\n");
    return 0;
}
