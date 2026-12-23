#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n), w = 0;
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    for (int r = 0; r < n; r++) if (w < 2 || a[r] != a[w - 2]) a[w++] = a[r];
    printf("%d\n", w);
    for (int i = 0; i < w; i++) printf(i + 1 < w ? "%d " : "%d\n", a[i]);
    return 0;
}
