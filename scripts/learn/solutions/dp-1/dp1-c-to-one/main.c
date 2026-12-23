#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int *best = calloc(n + 1, sizeof(int));
    for (int i = 2; i <= n; i++) {
        int b = best[i - 1];
        if (i % 2 == 0 && best[i / 2] < b) b = best[i / 2];
        if (i % 3 == 0 && best[i / 3] < b) b = best[i / 3];
        best[i] = b + 1;                         /* one move, then the best from there */
    }
    printf("%d\n", best[n]);
    free(best);
    return 0;
}
