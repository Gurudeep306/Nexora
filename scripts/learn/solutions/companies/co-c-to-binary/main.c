#include <stdio.h>

int main(void) {
    unsigned long long n;
    if (scanf("%llu", &n) != 1) return 0;
    if (n == 0) { printf("0\n"); return 0; }
    char bits[70];
    int k = 0;
    while (n > 0) { bits[k++] = '0' + n % 2; n /= 2; }   /* lowest bit first */
    while (k > 0) putchar(bits[--k]);                    /* print them back to front */
    putchar('\n');
    return 0;
}
