#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        int x;
        scanf("%d", &x);
        unsigned u = (unsigned)x;          /* the same 32 bits */
        char s[33];
        for (int b = 31; b >= 0; b--) s[31 - b] = (u >> b & 1) ? '1' : '0';
        s[32] = '\0';
        puts(s);
    }
    return 0;
}
