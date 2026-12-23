#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    static long long a[2000];
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long inv = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (a[i] > a[j]) inv++;
    int new_min = 0;
    long long m = a[0];
    for (int i = 1; i < n; i++) if (a[i] < m) { new_min++; m = a[i]; }
    printf("%lld\n", inv + (n - 1) - new_min);
    return 0;
}
