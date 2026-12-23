#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    scanf("%d %d", &n, &q);
    /* circular queue of (process, time left); it never holds more than n entries */
    int *id = malloc(sizeof(int) * n), *left = malloc(sizeof(int) * n);
    long long *finish = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) { id[i] = i; scanf("%d", &left[i]); }
    int head = 0, size = n;
    long long t = 0;
    while (size) {
        int i = id[head], l = left[head];
        head = (head + 1) % n;
        size--;
        int run = l < q ? l : q;
        t += run;
        if (l > run) {                                /* not done: back of the line */
            int back = (head + size) % n;
            id[back] = i;
            left[back] = l - run;
            size++;
        } else finish[i] = t;
    }
    for (int i = 0; i < n; i++) printf(i + 1 == n ? "%lld\n" : "%lld ", finish[i]);
    free(id); free(left); free(finish);
    return 0;
}
