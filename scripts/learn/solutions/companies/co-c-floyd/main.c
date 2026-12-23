#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int k = 1;                                          /* the next number to print */
    for (int i = 1; i <= n; i++)
        for (int j = 0; j < i; j++, k++) printf(j + 1 < i ? "%d " : "%d\n", k);
    return 0;
}
