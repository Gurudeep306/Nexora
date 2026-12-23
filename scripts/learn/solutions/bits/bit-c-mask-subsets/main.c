#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int mask = 1; mask < (1 << n); mask++) {
        int first = 1;
        for (int i = 0; i < n; i++)
            if (mask >> i & 1) {
                printf(first ? "%d" : " %d", i + 1);
                first = 0;
            }
        putchar('\n');
    }
    return 0;
}
