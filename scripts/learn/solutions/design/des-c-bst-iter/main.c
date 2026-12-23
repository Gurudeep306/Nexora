#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int n; scanf("%d", &n);
    long long *key = malloc(sizeof(long long) * n);
    int *L = malloc(sizeof(int) * n), *R = malloc(sizeof(int) * n), *st = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) {
        scanf("%lld", &key[i]);
        L[i] = R[i] = -1;
        if (i == 0) continue;
        int cur = 0;                                     /* walk down from the root to insert */
        for (;;) {
            int *next = key[i] < key[cur] ? &L[cur] : &R[cur];
            if (*next < 0) { *next = i; break; }
            cur = *next;
        }
    }
    int sp = 0;
    for (int x = 0; x >= 0; x = L[x]) st[sp++] = x;      /* the left chain of the root */
    int q; scanf("%d", &q);
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (strcmp(op, "hasNext") == 0) { puts(sp ? "true" : "false"); continue; }
        if (!sp) { puts("NONE"); continue; }
        int x = st[--sp];
        printf("%lld\n", key[x]);
        for (int y = R[x]; y >= 0; y = L[y]) st[sp++] = y;   /* the right subtree comes next */
    }
    return 0;
}
