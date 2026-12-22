#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int cand = 0, count = 0;
    for (int i = 0; i < n; i++) {
        if (count == 0) cand = a[i];            /* nothing left: a[i] takes over */
        count += (a[i] == cand) ? 1 : -1;       /* a vote against cancels one for */
    }
    long long votes = 0;
    for (int i = 0; i < n; i++) votes += (a[i] == cand);   /* check the only possible winner */
    printf("%d\n", 2 * votes > n ? cand : -1);
    free(a);
    return 0;
}
