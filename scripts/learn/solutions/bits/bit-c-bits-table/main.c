#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *bits = calloc(n + 1, sizeof(int));
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
    for (int i = 0; i <= n; i++) printf("%d%c", bits[i], i < n ? ' ' : '\n');
    free(bits);
    return 0;
}
