#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *out = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int lo = 0, hi = n - 1;
    for (int k = n - 1; k >= 0; k--) {                    /* fill from the back */
        long long L = a[lo] < 0 ? -a[lo] : a[lo], H = a[hi] < 0 ? -a[hi] : a[hi];
        if (L > H) { out[k] = L * L; lo++; }
        else { out[k] = H * H; hi--; }                    /* the bigger end square goes last */
    }
    for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", out[i]);
    printf("\n");
    free(a); free(out);
    return 0;
}
