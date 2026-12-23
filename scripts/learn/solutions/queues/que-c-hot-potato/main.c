#include <stdio.h>
#include <string.h>

int kids[2005];

int main(void) {
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    for (int i = 0; i < n; i++) kids[i] = i + 1;
    int size = n;
    long long p = 0;                                    /* index of the front of the queue */
    int first = 1;
    while (size > 1) {
        p = (p + k - 1) % size;                         /* k-1 passes move the front k-1 places */
        printf(first ? "%d" : " %d", kids[p]);
        first = 0;
        memmove(kids + p, kids + p + 1, sizeof(int) * (size - p - 1));
        size--;
        if (p == size) p = 0;
    }
    printf("\n%d\n", kids[0]);
    return 0;
}
