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
    char *color = calloc(n + 1, 1); // 0 white, 1 grey, 2 black
    int *stNode = malloc(sizeof(int) * (n + 1)), *stIdx = malloc(sizeof(int) * (n + 1));
    long long back = 0;
    for (int r = 1; r <= n; r++) {
        if (color[r]) continue;
        color[r] = 1;
        int sp = 0;
        stNode[0] = r;
        stIdx[0] = start[r];
        while (sp >= 0) {
            int u = stNode[sp];
            if (stIdx[sp] < start[u + 1]) {
                int v = nb[stIdx[sp]++];
                if (color[v] == 0) {
                    color[v] = 1;
                    sp++;
                    stNode[sp] = v;
                    stIdx[sp] = start[v];
                } else if (color[v] == 1) {
                    back++; // v is on the current path: a cycle closes
                }
            } else {
                color[u] = 2;
                sp--;
            }
        }
    }
    printf("%lld\n", back);
    return 0;
}
