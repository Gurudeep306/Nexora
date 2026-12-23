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
    }
    for (int u = 1; u <= n + 1; u++) start[u] += start[u - 1];
    int *fill = malloc(sizeof(int) * (n + 2));
    for (int u = 0; u <= n + 1; u++) fill[u] = start[u];
    int *nb = malloc(sizeof(int) * (2 * m + 1));
    for (int i = 0; i < m; i++) {
        nb[fill[eu[i]]++] = ev[i];
    }
    for (int u = 1; u <= n; u++) qsort(nb + start[u], start[u + 1] - start[u], sizeof(int), cmp);
    char *seen = calloc(n + 1, 1);
    int *stNode = malloc(sizeof(int) * (n + 1)), *stIdx = malloc(sizeof(int) * (n + 1));
    int *post = malloc(sizeof(int) * (n + 1)), k = 0;
    for (int r = 1; r <= n; r++) {
        if (seen[r]) continue;
        seen[r] = 1;
        int sp = 0;
        stNode[0] = r;
        stIdx[0] = start[r];
        while (sp >= 0) {
            int u = stNode[sp];
            if (stIdx[sp] < start[u + 1]) {
                int v = nb[stIdx[sp]++];
                if (!seen[v]) {
                    seen[v] = 1;
                    sp++;
                    stNode[sp] = v;
                    stIdx[sp] = start[v];
                }
            } else {
                post[k++] = u; // u finishes: everything it reaches is done
                sp--;
            }
        }
    }
    for (int i = n - 1; i >= 0; i--) printf(i < n - 1 ? " %d" : "%d", post[i]);
    printf("\n");
    return 0;
}
