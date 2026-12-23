#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        int n;
        scanf("%d", &n);
        long long f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        int h = 0;
        while ((1LL << h) < f) h++;
        printf("%d\n", h);
    }
    return 0;
}
