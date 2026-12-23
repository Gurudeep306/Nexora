#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *q = malloc(sizeof(long long) * 2 * n), *first = malloc(sizeof(long long) * n);
    int head = 0, tail = 0, fh = 0, ft = 0;
    for (int i = 0; i < n; i++) scanf("%lld", &q[tail++]);
    for (int i = 0; i < n / 2; i++) first[ft++] = q[head++];   /* first half waits apart */
    for (int i = 0; i < n / 2; i++) {
        q[tail++] = first[fh++];                               /* a_i to the back */
        q[tail++] = q[head++];                                 /* then b_i to the back */
    }
    for (int i = head; i < tail; i++) printf(i + 1 == tail ? "%lld\n" : "%lld ", q[i]);
    free(q);
    free(first);
    return 0;
}
