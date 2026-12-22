#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int q;
    if (scanf("%d", &q) != 1) return 0;
    long long *mins = malloc(sizeof(long long) * q);      /* mins[i] = min of the bottom i+1 values */
    int size = 0;
    char op[8];
    while (q--) {
        scanf("%7s", op);
        if (strcmp(op, "push") == 0) {
            long long x; scanf("%lld", &x);
            mins[size] = (size == 0 || x < mins[size - 1]) ? x : mins[size - 1];
            size++;
        } else if (strcmp(op, "pop") == 0) size--;
        else printf("%lld\n", mins[size - 1]);            /* the minimum stored with the top */
    }
    free(mins);
    return 0;
}
