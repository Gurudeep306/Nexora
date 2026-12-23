#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    long long *hits = malloc(sizeof(long long) * (q + 1));
    int head = 0, tail = 0;                      /* the queue is hits[head..tail) */
    char op[8];
    while (q--) {
        long long t; scanf("%7s %lld", op, &t);
        if (op[0] == 'h') { hits[tail++] = t; continue; }
        while (head < tail && hits[head] <= t - 300) head++;   /* too old, forever */
        printf("%d\n", tail - head);
        printed = 1;
    }
    if (!printed) puts("NONE");
    free(hits);
    return 0;
}
