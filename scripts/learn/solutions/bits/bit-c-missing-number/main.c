#include <stdio.h>

int main(void) {
    int n, x = 0, v;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i <= n; i++) x ^= i;
    for (int i = 0; i < n; i++) {
        scanf("%d", &v);
        x ^= v;
    }
    printf("%d\n", x);
    return 0;
}
