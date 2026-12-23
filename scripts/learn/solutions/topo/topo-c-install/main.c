#include <stdio.h>
#include <stdlib.h>

static int *h, size = 0;

static void push(int x) {
    int i = size++;
    h[i] = x;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (h[p] <= h[i]) break;
        int tmp = h[p]; h[p] = h[i]; h[i] = tmp;
        i = p;
    }
}

static int pop(void) {
    int top = h[0];
    h[0] = h[--size];
    int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, s = i;
        if (l < size && h[l] < h[s]) s = l;
        if (r < size && h[r] < h[s]) s = r;
        if (s == i) break;
        int tmp = h[s]; h[s] = h[i]; h[i] = tmp;
        i = s;
    }
    return top;
}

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
    int t;
    scanf("%d", &t);
    int *ind = calloc(n + 1, sizeof(int)), *rstart = calloc(n + 2, sizeof(int));
    for (int i = 0; i < m; i++) {
        ind[ev[i]]++;
        rstart[ev[i] + 1]++;
    }
    for (int u = 1; u <= n + 1; u++) rstart[u] += rstart[u - 1];
    int *rfill = malloc(sizeof(int) * (n + 2)), *rnb = malloc(sizeof(int) * (m + 1));
    for (int u = 0; u <= n + 1; u++) rfill[u] = rstart[u];
    for (int i = 0; i < m; i++) rnb[rfill[ev[i]]++] = eu[i];
    char *need = calloc(n + 1, 1);
    int *st = malloc(sizeof(int) * (n + 1)), sp = 0;
    need[t] = 1;
    st[sp++] = t;
    while (sp > 0) { // walk arrows backwards: everything t depends on
        int u = st[--sp];
        for (int j = rstart[u]; j < rstart[u + 1]; j++) {
            int v = rnb[j];
            if (!need[v]) { need[v] = 1; st[sp++] = v; }
        }
    }
    h = malloc(sizeof(int) * (n + 1));
    int *order = malloc(sizeof(int) * (n + 1)), cnt = 0;
    for (int x = 1; x <= n; x++) if (need[x] && ind[x] == 0) push(x);
    while (size > 0) {
        int u = pop();
        order[cnt++] = u;
        for (int j = start[u]; j < start[u + 1]; j++) {
            int v = nb[j];
            if (need[v] && --ind[v] == 0) push(v); // only needed packages
        }
    }
    printf("%d\n", cnt);
    for (int i = 0; i < cnt; i++) printf(i ? " %d" : "%d", order[i]);
    printf("\n");
    return 0;
}
