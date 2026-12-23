#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    scanf("%d", &n);
    int *a = malloc(sizeof(int) * n), *b = malloc(sizeof(int) * n);
    for (int k = 0; k < n; k++) scanf("%d", &a[k]);
    for (int k = 0; k < n; k++) scanf("%d", &b[k]);
    qsort(a, n, sizeof(int), cmp);
    qsort(b, n, sizeof(int), cmp);
    int i = 0, wins = 0;
    for (int k = 0; k < n; k++)
        if (a[k] > b[i]) { wins++; i++; }  /* weakest card that still wins */
    printf("%d\n", wins);
    return 0;
}
