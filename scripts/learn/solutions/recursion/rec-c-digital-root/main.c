#include <stdio.h>

static char s[100005];

int main(void) {
    if (scanf("%100004s", s) != 1) return 0;
    long long d = 0;
    for (int i = 0; s[i]; i++) d += s[i] - '0';   /* the one big digit sum */
    while (d >= 10) {                              /* the tail call, as a loop */
        long long t = 0;
        for (; d; d /= 10) t += d % 10;
        d = t;
    }
    printf("%lld\n", d);
    return 0;
}
