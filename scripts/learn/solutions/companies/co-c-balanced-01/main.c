#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *first = malloc(sizeof(int) * (2 * n + 1));      /* running sum s lives at s + n */
    for (int i = 0; i <= 2 * n; i++) first[i] = -2;      /* -2 = not seen */
    first[n] = -1;                                       /* sum 0 before the array starts */
    int p = 0, best = 0;
    for (int i = 0; i < n; i++) {
        int x; scanf("%d", &x);
        p += x == 1 ? 1 : -1;
        if (first[p + n] != -2) { if (i - first[p + n] > best) best = i - first[p + n]; }
        else first[p + n] = i;                           /* keep only the earliest position */
    }
    printf("%d\n", best);
    free(first);
    return 0;
}
