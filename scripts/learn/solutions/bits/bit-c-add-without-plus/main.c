#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        int x, y;
        scanf("%d %d", &x, &y);
        unsigned a = (unsigned)x, b = (unsigned)y;
        while (b) {
            unsigned carry = (a & b) << 1;
            a ^= b;
            b = carry;
        }
        printf("%d\n", (int)a);
    }
    return 0;
}
