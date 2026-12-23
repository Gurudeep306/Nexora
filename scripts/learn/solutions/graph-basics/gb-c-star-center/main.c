#include <stdio.h>

int main(void) {
    int n, m, a, b, c, d;
    if (scanf("%d %d %d %d %d %d", &n, &m, &a, &b, &c, &d) != 6) return 0;
    /* the centre is the only node shared by the first two edges */
    printf("%d\n", (a == c || a == d) ? a : b);
    return 0;
}
