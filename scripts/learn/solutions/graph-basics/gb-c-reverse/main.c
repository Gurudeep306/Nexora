#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *a, const void *b) { return *(const int *)a - *(const int *)b; }

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    int *start = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        scanf("%d %d", &eu[i], &ev[i]);
        start[ev[i] + 1]++;
    }
    for (int v = 1; v <= n + 1; v++) start[v] += start[v - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int v = 0; v <= n + 1; v++) fill[v] = start[v];
    int *rev = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) rev[fill[ev[i]]++] = eu[i]; /* u -> v becomes v -> u */
    for (int v = 1; v <= n; v++) {
        int d = start[v + 1] - start[v];
        qsort(rev + start[v], d, sizeof(int), cmp);
        printf("%d", d);
        for (int k = start[v]; k < start[v + 1]; k++) printf(" %d", rev[k]);
        printf("\n");
    }
    return 0;
}
