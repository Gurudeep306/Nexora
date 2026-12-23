#include <stdio.h>

/* The k-th string in the queue (counting from 1) is the binary form of k,
   so the queue can store numbers and print them as binary. */
static int q[40010];

void print_bin(int x) {
    char buf[32];
    int len = 0;
    while (x) { buf[len++] = '0' + (x & 1); x >>= 1; }
    while (len) putchar(buf[--len]);
}

int main(void) {
    int n;
    scanf("%d", &n);
    int head = 0, tail = 0;
    q[tail++] = 1;
    for (int i = 0; i < n; i++) {
        int x = q[head++];
        if (i) putchar(' ');
        print_bin(x);
        q[tail++] = 2 * x;              /* x followed by 0 */
        q[tail++] = 2 * x + 1;          /* x followed by 1 */
    }
    putchar('\n');
    return 0;
}
