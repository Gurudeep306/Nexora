#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int *a = malloc(n * sizeof *a);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int left = 0, zeros = 0, best = 0;
    for (int right = 0; right < n; right++) {
        if (a[right] == 0) zeros++;
        while (zeros > k) if (a[left++] == 0) zeros--;   /* too many repairs: shrink */
        if (right - left + 1 > best) best = right - left + 1;
    }
    printf("%d\n", best);
    free(a);
    return 0;
}
