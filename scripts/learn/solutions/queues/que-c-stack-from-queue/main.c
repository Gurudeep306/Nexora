#include <stdio.h>

#define CAP 4096
long long a[CAP];          /* a queue on a circular buffer */
int head = 0, size = 0;

void enqueue(long long x) { a[(head + size++) % CAP] = x; }
long long dequeue(void) { long long x = a[head]; head = (head + 1) % CAP; size--; return x; }

int main(void) {
    int q;
    scanf("%d", &q);
    char op[6];
    while (q--) {
        scanf("%5s", op);
        if (op[1] == 'u') {
            long long x;
            scanf("%lld", &x);
            enqueue(x);
            for (int r = 1; r < size; r++) enqueue(dequeue());   /* rotate the older values behind x */
        } else if (op[0] == 's') {
            printf("%d\n", size);
        } else if (size == 0) {
            puts("EMPTY");
        } else if (op[0] == 'p') {
            printf("%lld\n", dequeue());
        } else {
            printf("%lld\n", a[head]);
        }
    }
    return 0;
}
