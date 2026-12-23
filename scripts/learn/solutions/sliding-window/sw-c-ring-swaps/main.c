#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n), m = 0;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); m += a[i]; }
    if (m == 0) { printf("0\n"); return 0; }
    int z = 0;
    for (int i = 0; i < m; i++) z += a[i] == 0;
    int best = z;
    for (int s = 1; s < n; s++) {
        z += (a[(s + m - 1) % n] == 0) - (a[s - 1] == 0);
        if (z < best) best = z;
    }
    printf("%d\n", best);
    return 0;
}
