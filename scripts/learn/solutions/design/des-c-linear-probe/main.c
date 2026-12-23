#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int m, q;
    scanf("%d %d", &m, &q);
    long long *table = malloc(sizeof(long long) * m);
    for (int i = 0; i < m; i++) table[i] = -1;       /* -1 = empty */
    char op[8];
    while (q--) {
        long long x; scanf("%7s %lld", op, &x);
        int i = (int)(x % m), probes = 1;
        while (table[i] != -1 && table[i] != x) { i = (i + 1) % m; probes++; }   /* walk to x or a gap */
        if (op[0] == 'i') {
            if (table[i] == -1) table[i] = x;
            printf("%d\n", probes);
        } else printf("%s %d\n", table[i] == x ? "found" : "missing", probes);
    }
    free(table);
    return 0;
}
