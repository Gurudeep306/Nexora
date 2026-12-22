#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *t = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &t[i]);
    int head = 0;                                   /* the queue is t[head .. i] */
    for (int i = 0; i < n; i++) {
        while (t[head] < t[i] - 3000) head++;       /* too old: leaves from the front */
        printf(i + 1 == n ? "%d\n" : "%d ", i - head + 1);
    }
    free(t);
    return 0;
}
