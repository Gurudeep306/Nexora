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
    printf("%lld\n", inv);
    return 0;
}
