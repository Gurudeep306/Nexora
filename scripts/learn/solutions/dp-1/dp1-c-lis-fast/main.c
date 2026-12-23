#include <stdio.h>

int tails[200000];

int main(void) {
    int n, size = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        int lo = 0, hi = size;                      /* first tail >= x */
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (tails[mid] < x) lo = mid + 1; else hi = mid;
        }
        tails[lo] = x;                              /* extend, or end a run lower */
        if (lo == size) size++;
    }
    printf("%d\n", size);
    return 0;
}
