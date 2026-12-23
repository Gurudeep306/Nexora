#include <stdio.h>
#include <string.h>

static char s[200005], t[400010];
static int d[400010];

int main(void) {
    int q;
    if (scanf("%200004s %d", s, &q) != 2) return 0;
    int n = strlen(s), m = 2 * n + 1;
    for (int i = 0; i < m; i++) t[i] = (i % 2 == 0) ? '#' : s[i / 2];
    int l = 0, r = -1;
    for (int i = 0; i < m; i++) {
        int k = 0;
        if (i <= r) k = d[l + r - i] < r - i ? d[l + r - i] : r - i;
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
        d[i] = k;
        if (i + k > r) { l = i - k; r = i + k; }
    }
    while (q--) {
        int a, b;
        if (scanf("%d %d", &a, &b) != 2) break;
        puts(d[a + b + 1] >= b - a + 1 ? "YES" : "NO");   /* centre of s[a..b] is t[a+b+1] */
    }
    return 0;
}
