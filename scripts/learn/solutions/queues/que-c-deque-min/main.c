#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    scanf("%d", &n);
    long long *d = malloc(sizeof(long long) * (2 * n + 1));
    int front = n, back = n;                 /* the deque is d[front .. back-1] */
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        if (back > front && x < d[front]) d[--front] = x;   /* a smaller start: front */
        else d[back++] = x;
    }
    for (int i = front; i < back; i++) printf(i + 1 == back ? "%lld\n" : "%lld ", d[i]);
    free(d);
    return 0;
}
