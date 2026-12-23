#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int *best = calloc(n + 1, sizeof(int));
    for (int i = 1; i <= n; i++) {
        int b = 1 << 30;
        for (int x = i; x > 0; x /= 10) {
            int d = x % 10;
            if (d && best[i - d] < b) b = best[i - d];   /* first move: subtract d */
        }
        best[i] = b + 1;
    }
    printf("%d\n", best[n]);
    free(best);
    return 0;
}
