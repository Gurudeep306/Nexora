#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, m;
    scanf("%d %d", &n, &m);
    long long *res = calloc(n, sizeof(long long));
    int *st = malloc(sizeof(int) * m), top = 0;
    long long prev = 0;
    char kind[8];
    for (int i = 0; i < m; i++) {
        int id;
        long long t;
        scanf("%d %7s %lld", &id, kind, &t);
        if (kind[0] == 's') {
            if (top > 0) res[st[top - 1]] += t - prev;
            st[top++] = id;
            prev = t;
        } else {
            res[st[--top]] += t - prev + 1;
            prev = t + 1;
        }
    }
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", res[i]);
    putchar('\n');
    return 0;
}
