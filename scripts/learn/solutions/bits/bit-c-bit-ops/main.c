#include <stdio.h>

int main(void) {
    long long x;
    int q;
    if (scanf("%lld %d", &x, &q) != 2) return 0;
    char op[8];
    while (q--) {
        int i;
        scanf("%7s %d", op, &i);
        long long m = 1LL << i;
        if (op[0] == 't' && op[1] == 'e') { printf("%lld\n", x >> i & 1); continue; }
        if (op[0] == 's') x |= m;
        else if (op[0] == 'c') x &= ~m;
        else x ^= m;
        printf("%lld\n", x);
    }
    return 0;
}
