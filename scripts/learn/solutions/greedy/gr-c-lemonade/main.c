#include <stdio.h>

int main(void) {
    int n, x, ok = 1;
    long long five = 0, ten = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%d", &x);
        if (!ok) continue;
        if (x == 5) five++;
        else if (x == 10) {
            if (five == 0) ok = 0; else { five--; ten++; }
        } else {                                   /* a 20: prefer 10 + 5 */
            if (ten > 0 && five > 0) { ten--; five--; }
            else if (five >= 3) five -= 3;
            else ok = 0;
        }
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
