#include <stdio.h>
#include <stdlib.h>

int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *S = malloc(sizeof(int) * n), *E = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    qsort(S, n, sizeof(int), cmp_int);
    qsort(E, n, sizeof(int), cmp_int);
    int rooms = 0, j = 0;
    for (int i = 0; i < n; i++) {
        if (E[j] <= S[i]) j++;
        else rooms++;
    }
    printf("%d\n", rooms);
    free(S); free(E);
    return 0;
}
