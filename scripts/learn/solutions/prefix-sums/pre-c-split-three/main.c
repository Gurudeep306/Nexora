#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *P = malloc(sizeof(long long) * (n + 1));
    P[0] = 0;
    for (int i = 0; i < n; i++) { long long x; scanf("%lld", &x); P[i + 1] = P[i] + x; }
    long long total = P[n], ways = 0;
    if (total % 3 == 0) {
        long long t = total / 3, firsts = 0;
        for (int j = 2; j < n; j++) {
            if (P[j - 1] == t) firsts++;
            if (P[j] == 2 * t) ways += firsts;
        }
    }
    printf("%lld\n", ways);
    return 0;
}
