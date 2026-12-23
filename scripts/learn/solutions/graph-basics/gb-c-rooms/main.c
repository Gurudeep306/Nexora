#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *start = malloc(sizeof(int) * (n + 1));
    int cap = 1024, total = 0;
    int *key = malloc(sizeof(int) * cap);
    for (int i = 0; i < n; i++) {
        int k;
        scanf("%d", &k);
        start[i] = total;
        for (int j = 0; j < k; j++) {
            if (total == cap) { cap *= 2; key = realloc(key, sizeof(int) * cap); }
            scanf("%d", &key[total++]); /* key v in room i: arrow i -> v */
        }
    }
    start[n] = total;
    char *opened = calloc(n, 1);
    int *st = malloc(sizeof(int) * n);
    int top = 0, count = 1;
    opened[0] = 1;
    st[top++] = 0;
    while (top > 0) {
        int u = st[--top];
        for (int k = start[u]; k < start[u + 1]; k++)
            if (!opened[key[k]]) { opened[key[k]] = 1; count++; st[top++] = key[k]; }
    }
    printf(count == n ? "YES\n" : "NO\n");
    return 0;
}
