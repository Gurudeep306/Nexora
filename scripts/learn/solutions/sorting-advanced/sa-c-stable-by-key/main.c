#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n), k = 0;
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); if (a[i] > k) k = a[i]; }
    int *start = calloc(k + 2, sizeof(int)), *out = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) start[a[i] + 1]++;
    for (int x = 1; x <= k + 1; x++) start[x] += start[x - 1];
    for (int i = 0; i < n; i++) out[start[a[i]]++] = i + 1;
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", out[i]);
    printf("\n");
    return 0;
}
