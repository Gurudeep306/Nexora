#include <stdio.h>

#define B 16
int a[100000], F[1 << B];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); F[a[i]]++; }
    for (int b = 0; b < B; b++)                       /* let bit b go: add the masks without it */
        for (int S = 0; S < (1 << B); S++)
            if (S >> b & 1) F[S] += F[S ^ (1 << b)];
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", F[a[i]]);
    printf("\n");
    return 0;
}
