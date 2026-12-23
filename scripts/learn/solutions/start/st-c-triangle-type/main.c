#include <stdio.h>

int main(void) {
    long long a, b, c, t;
    scanf("%lld %lld %lld", &a, &b, &c);
    if (a > b) { t = a; a = b; b = t; }   /* sort the three: a <= b <= c */
    if (b > c) { t = b; b = c; c = t; }
    if (a > b) { t = a; a = b; b = t; }
    if (a + b <= c) puts("Invalid");      /* 64-bit: a + b can reach 2e9 */
    else if (a == c) puts("Equilateral");
    else if (a == b || b == c) puts("Isosceles");
    else puts("Scalene");
    return 0;
}
