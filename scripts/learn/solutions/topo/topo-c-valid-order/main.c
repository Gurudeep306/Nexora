#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    int *eu = malloc(sizeof(int) * (m + 1)), *ev = malloc(sizeof(int) * (m + 1));
    for (int i = 0; i < m; i++) scanf("%d %d", &eu[i], &ev[i]);
    int *pos = malloc(sizeof(int) * (n + 1));
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        pos[x] = i; // where task x sits in the order
    }
    for (int i = 0; i < m; i++) {
        if (pos[eu[i]] >= pos[ev[i]]) { // this arrow points backwards
            printf("NO\n");
            return 0;
        }
    }
    printf("YES\n");
    return 0;
}
