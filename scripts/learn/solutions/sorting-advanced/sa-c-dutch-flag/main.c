#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int lt = 0, i = 0, gt = n - 1, t;
    while (i <= gt) {
        if (a[i] == 0) { t = a[lt]; a[lt] = a[i]; a[i] = t; lt++; i++; }
        else if (a[i] == 2) { t = a[gt]; a[gt] = a[i]; a[i] = t; gt--; }
        else i++;
    }
    for (int k = 0; k < n; k++) printf(k ? " %d" : "%d", a[k]);
    printf("\n");
    return 0;
}
