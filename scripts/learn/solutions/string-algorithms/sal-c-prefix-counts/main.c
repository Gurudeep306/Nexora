#include <stdio.h>
#include <string.h>

static char s[200005];
static int pi[200005], cnt[200006];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int n = strlen(s);
    pi[0] = 0;
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    for (int i = 0; i < n; i++) cnt[pi[i]]++;
    for (int L = n; L >= 1; L--) cnt[pi[L - 1]] += cnt[L];   /* push down each border chain */
    for (int L = 1; L <= n; L++) printf(L > 1 ? " %d" : "%d", cnt[L] + 1);
    printf("\n");
    return 0;
}
