#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int cur = 0, best = 0;                       /* cur = run of 1s ending here */
    for (int i = 0; i < n; i++) {
        int x; scanf("%d", &x);
        cur = (x == 1) ? cur + 1 : 0;
        if (cur > best) best = cur;              /* update every step, not only at a 0 */
    }
    printf("%d\n", best);
    return 0;
}
