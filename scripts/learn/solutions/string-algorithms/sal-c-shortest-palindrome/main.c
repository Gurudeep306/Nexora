#include <stdio.h>
#include <string.h>

static char s[200005], t[400010];
static int pi[400010];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int n = strlen(s), m = 2 * n + 1;
    for (int i = 0; i < n; i++) {
        t[i] = s[i];
        t[n + 1 + i] = s[n - 1 - i];   /* the reverse of s */
    }
    t[n] = '#';
    pi[0] = 0;
    for (int i = 1; i < m; i++) {
        int j = pi[i - 1];
        while (j > 0 && t[i] != t[j]) j = pi[j - 1];
        if (t[i] == t[j]) j++;
        pi[i] = j;
    }
    int k = pi[m - 1];   /* longest palindromic prefix of s */
    fwrite(t + n + 1, 1, n - k, stdout);
    fputs(s, stdout);
    putchar('\n');
    return 0;
}
