#include <stdio.h>
#include <string.h>

#define MAXN 200005

static char s[MAXN], t[2 * MAXN + 1];
static int d[2 * MAXN + 1];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int n = strlen(s), m = 2 * n + 1, l = 0, r = -1;
    for (int i = 0; i < m; i++) t[i] = (i % 2) ? s[i / 2] : '#';
    for (int i = 0; i < m; i++) {   /* d[i]: length in s of the longest palindrome centred at t[i] */
        int k = (i > r) ? 0 : (d[l + r - i] < r - i ? d[l + r - i] : r - i);
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
        d[i] = k;
        if (i + k > r) { l = i - k; r = i + k; }
    }
    /* The prefix s[0..L-1] is centred at t[L]; it is a palindrome when that radius reaches it. */
    int count = 0;
    for (int L = 1; L <= n; L++) if (d[L] >= L) count++;
    printf("%d\n", count);
    return 0;
}
