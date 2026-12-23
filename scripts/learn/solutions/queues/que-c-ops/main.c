#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int q;
    if (scanf("%d", &q) != 1) return 0;
    long long *a = malloc(sizeof(long long) * q);
    int head = 0, tail = 0;            /* the queue is a[head .. tail-1] */
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (op[0] == 'e') {
            scanf("%lld", &a[tail++]);
        } else if (op[0] == 'd') {
            if (head == tail) puts("EMPTY");
            else printf("%lld\n", a[head++]);
        } else if (op[0] == 'f') {
            if (head == tail) puts("EMPTY");
            else printf("%lld\n", a[head]);
        } else {
            printf("%d\n", tail - head);
        }
    }
    free(a);
    return 0;
}
