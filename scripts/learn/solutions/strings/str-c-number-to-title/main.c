#include <stdio.h>

int main(void) {
    long long n;
    if (scanf("%lld", &n) != 1) return 0;
    char out[16];
    int len = 0;
    while (n > 0) {
        n -= 1;
        out[len++] = (char) ('A' + n % 26);
        n /= 26;
    }
    for (int i = len - 1; i >= 0; i--) putchar(out[i]);
    putchar('\n');
    return 0;
}
