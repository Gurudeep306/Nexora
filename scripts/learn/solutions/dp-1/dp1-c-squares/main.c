#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int *best = malloc(sizeof(int) * (n + 1));
    best[0] = 0;
    for (int i = 1; i <= n; i++) {
        best[i] = i;                                 /* i ones always work */
        for (int k = 1; k * k <= i; k++)             /* the last square is k*k */
            if (best[i - k * k] + 1 < best[i]) best[i] = best[i - k * k] + 1;
    }
    printf("%d\n", best[n]);
    free(best);
    return 0;
}
