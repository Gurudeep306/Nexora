#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n), *out = malloc(sizeof(int) * n), mx = 0;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (a[i] > mx) mx = a[i]; }
    long long exp = 1;
    do {
        int cnt[10] = {0};
        for (int i = 0; i < n; i++) cnt[a[i] / exp % 10]++;
        for (int d = 1; d < 10; d++) cnt[d] += cnt[d - 1];
        for (int i = n - 1; i >= 0; i--) out[--cnt[a[i] / exp % 10]] = a[i];
        int *t = a; a = out; out = t;
        for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", a[i]);
        printf("\n");
        exp *= 10;
    } while (exp <= mx);
    return 0;
}
