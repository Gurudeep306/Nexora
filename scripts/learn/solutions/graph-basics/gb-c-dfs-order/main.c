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
        start[eu[i] + 1]++;
        start[ev[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
        nb[fill[ev[i]]++] = eu[i];
    }
    for (int u = 1; u <= n; u++) qsort(nb + start[u], start[u + 1] - start[u], sizeof(int), cmp);
    char *seen = calloc(n + 1, 1);
    int *st = malloc(sizeof(int) * (2 * m + 2)); /* our own stack: no recursion limit */
    int top = 0, first = 1;
    st[top++] = 1;
    while (top > 0) {
        int u = st[--top];
        if (seen[u]) continue; /* pushed earlier by another parent, already entered */
        seen[u] = 1;
        printf(first ? "%d" : " %d", u);
        first = 0;
        for (int k = start[u + 1] - 1; k >= start[u]; k--) /* smallest ends on top */
            if (!seen[nb[k]]) st[top++] = nb[k];
    }
    printf("\n");
    return 0;
}
