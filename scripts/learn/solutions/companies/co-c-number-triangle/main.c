#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 1; i <= n; i++)
        for (int k = 1; k <= i; k++) printf(k < i ? "%d " : "%d\n", k);   /* no space after the last */
    return 0;
}
