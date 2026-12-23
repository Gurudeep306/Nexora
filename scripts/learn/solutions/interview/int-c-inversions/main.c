#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *tmp = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    long long c = 0;
    for (int w = 1; w < n; w *= 2) {               /* bottom-up merge sort */
        for (int lo = 0; lo < n - w; lo += 2 * w) {
            int mid = lo + w, hi = lo + 2 * w < n ? lo + 2 * w : n;
            int i = lo, j = mid, k = lo;
            while (i < mid && j < hi) {
                if (a[i] <= a[j]) tmp[k++] = a[i++];     /* ties: left first */
                else { c += mid - i; tmp[k++] = a[j++]; } /* a[j] beats the rest of the left half */
            }
            while (i < mid) tmp[k++] = a[i++];
            while (j < hi) tmp[k++] = a[j++];
            memcpy(a + lo, tmp + lo, sizeof(long long) * (hi - lo));
        }
    }
    printf("%lld\n", c);
    free(a); free(tmp);
    return 0;
}
