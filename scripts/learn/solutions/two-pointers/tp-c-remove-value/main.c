#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, v;
    if (scanf("%d %d", &n, &v) != 2) return 0;
    int *a = malloc(sizeof(int) * n), w = 0;
    for (int r = 0; r < n; r++) { scanf("%d", &a[r]); if (a[r] != v) a[w++] = a[r]; }
    printf("%d\n", w);
    for (int i = 0; i < w; i++) printf(i + 1 < w ? "%d " : "%d\n", a[i]);
    return 0;
}
