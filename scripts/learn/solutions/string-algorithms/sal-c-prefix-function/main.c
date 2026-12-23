#include <stdio.h>
#include <string.h>

static char s[200005];
static int pi[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int n = strlen(s);
    pi[0] = 0;
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];   /* next shorter border */
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", pi[i]);
    printf("\n");
    return 0;
}
