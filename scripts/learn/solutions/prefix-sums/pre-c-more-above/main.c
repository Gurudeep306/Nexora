#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long t;
    if (scanf("%d %lld", &n, &t) != 2) return 0;
    int *first = malloc(sizeof(int) * (2 * n + 3));
    for (int i = 0; i < 2 * n + 3; i++) first[i] = -2;
    int bal = 0, best = 0;
    for (int j = 0; j < n; j++) {
        long long x;
        scanf("%lld", &x);
        bal += x > t ? 1 : -1;
        if (bal > 0) best = j + 1;
        else if (first[bal + n] != -2 && j - first[bal + n] > best) best = j - first[bal + n];
        if (first[bal + n + 1] == -2) first[bal + n + 1] = j;
    }
    printf("%d\n", best);
    return 0;
}
