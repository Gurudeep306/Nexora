#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int (*nxt)[2] = calloc((size_t)30 * n + 2, sizeof *nxt);   /* 0 means "no child" */
    int size = 1;
    for (int i = 0; i < n; i++) {
        int cur = 0;
        for (int b = 29; b >= 0; b--) {
            int bit = a[i] >> b & 1;
            if (!nxt[cur][bit]) nxt[cur][bit] = size++;
            cur = nxt[cur][bit];
        }
    }
    int best = 0;
    for (int i = 0; i < n; i++) {
        int cur = 0, x = 0;
        for (int b = 29; b >= 0; b--) {
            int want = (a[i] >> b & 1) ^ 1;
            if (nxt[cur][want]) { x |= 1 << b; cur = nxt[cur][want]; }
            else cur = nxt[cur][want ^ 1];
        }
        if (x > best) best = x;
    }
    printf("%d\n", best);
    free(a);
    free(nxt);
    return 0;
}
