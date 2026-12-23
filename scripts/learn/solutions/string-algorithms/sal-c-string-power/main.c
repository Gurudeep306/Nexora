#include <stdio.h>
#include <string.h>

static char s[1000005];
static int pi[1000005];

int main(void) {
    if (scanf("%1000004s", s) != 1) return 0;
    int n = strlen(s);
    pi[0] = 0;
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    int p = n - pi[n - 1];   /* the smallest period */
    printf("%d\n", n % p == 0 ? n / p : 1);
    return 0;
}
