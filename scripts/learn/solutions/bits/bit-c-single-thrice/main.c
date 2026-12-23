#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int ans = 0;
    for (int b = 0; b < 31; b++) {
        int c = 0;
        for (int i = 0; i < n; i++) c += a[i] >> b & 1;
        if (c % 3) ans |= 1 << b;
    }
    printf("%d\n", ans);
    free(a);
    return 0;
}
