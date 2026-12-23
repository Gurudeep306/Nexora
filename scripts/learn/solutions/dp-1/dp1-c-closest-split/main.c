#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, a[200], total = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); total += a[i]; }
    char *can = calloc(total + 1, 1);
    can[0] = 1;
    for (int i = 0; i < n; i++)
        for (int s = total; s >= a[i]; s--) if (can[s - a[i]]) can[s] = 1;
    int s = total / 2;
    while (!can[s]) s--;                            /* the reachable sum nearest the middle */
    printf("%d\n", total - 2 * s);
    free(can);
    return 0;
}
