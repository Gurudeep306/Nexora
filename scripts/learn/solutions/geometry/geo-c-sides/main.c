#include <stdio.h>

int main(void) {
    long long ax, ay, bx, by, px, py;
    int n, left = 0, right = 0, on = 0;
    if (scanf("%lld %lld %lld %lld %d", &ax, &ay, &bx, &by, &n) != 5) return 0;
    long long ux = bx - ax, uy = by - ay;
    for (int i = 0; i < n; i++) {
        scanf("%lld %lld", &px, &py);
        long long c = ux * (py - ay) - uy * (px - ax);   /* orient(A, B, P) */
        if (c > 0) left++;
        else if (c < 0) right++;
        else on++;
    }
    printf("%d %d %d\n", left, right, on);
    return 0;
}
