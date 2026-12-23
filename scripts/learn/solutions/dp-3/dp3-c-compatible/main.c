#include <stdio.h>

#define B 16
int a[100000], W[1 << B];

int main(void) {
    int n, FULL = (1 << B) - 1;
    scanf("%d", &n);
    for (int S = 0; S <= FULL; S++) W[S] = -1;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); W[a[i]] = a[i]; }
    for (int b = 0; b < B; b++)                       /* W[S] = the largest value inside S */
        for (int S = 0; S <= FULL; S++)
            if ((S >> b & 1) && W[S ^ (1 << b)] > W[S]) W[S] = W[S ^ (1 << b)];
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", W[FULL ^ a[i]]);
    printf("\n");
    return 0;
}
