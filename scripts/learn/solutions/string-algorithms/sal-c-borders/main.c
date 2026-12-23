#include <stdio.h>
#include <string.h>

static char s[1000005];
static int pi[1000005], out[1000005];

int main(void) {
    if (scanf("%1000004s", s) != 1) return 0;
    int n = strlen(s), k = 0;
    pi[0] = 0;
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && s[i] != s[j]) j = pi[j - 1];
        if (s[i] == s[j]) j++;
        pi[i] = j;
    }
    for (int b = pi[n - 1]; b > 0; b = pi[b - 1]) out[k++] = b;   /* the border chain */
    printf("%d\n", k);
    for (int i = k - 1; i >= 0; i--) printf(i == k - 1 ? "%d" : " %d", out[i]);
    printf("\n");
    return 0;
}
