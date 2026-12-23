#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    long long *q = malloc(sizeof(long long) * 2 * n), *st = malloc(sizeof(long long) * k);
    int head = 0, tail = 0, top = 0;           /* queue q[head..tail-1], stack st[0..top-1] */
    for (int i = 0; i < n; i++) scanf("%lld", &q[tail++]);
    for (int i = 0; i < k; i++) st[top++] = q[head++];         /* 1. first k onto the stack */
    while (top) q[tail++] = st[--top];                         /* 2. back into the queue, reversed */
    for (int i = 0; i < n - k; i++) q[tail++] = q[head++];     /* 3. the rest goes behind them */
    for (int i = head; i < tail; i++) printf(i + 1 == tail ? "%lld\n" : "%lld ", q[i]);
    free(q);
    free(st);
    return 0;
}
