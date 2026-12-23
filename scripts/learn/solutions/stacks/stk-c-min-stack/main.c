#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int q;
    scanf("%d", &q);
    long long *val = malloc(sizeof(long long) * q), *mn = malloc(sizeof(long long) * q);
    int top = 0, printed = 0;
    char op[8];
    for (int i = 0; i < q; i++) {
        scanf("%7s", op);
        if (op[1] == 'u') {
            long long x;
            scanf("%lld", &x);
            val[top] = x;
            mn[top] = top == 0 || x < mn[top - 1] ? x : mn[top - 1];
            top++;
        } else if (op[0] == 'p') {
            if (top == 0) { puts("EMPTY"); printed = 1; } else top--;
        } else {
            printed = 1;
            if (top == 0) puts("EMPTY");
            else printf("%lld\n", op[0] == 't' ? val[top - 1] : mn[top - 1]);
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
