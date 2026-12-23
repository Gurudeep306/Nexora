#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        unsigned x, ans = 0;
        scanf("%u", &x);
        for (int i = 0; i < 32; i++) {
            ans = (ans << 1) | (x & 1u);
            x >>= 1;
        }
        printf("%u\n", ans);
    }
    return 0;
}
