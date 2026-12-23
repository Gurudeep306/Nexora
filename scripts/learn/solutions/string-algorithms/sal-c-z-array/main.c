#include <stdio.h>
#include <string.h>

static char s[200005];
static int z[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int n = strlen(s), l = 0, r = 0;
    z[0] = n;
    for (int i = 1; i < n; i++) {
        z[i] = 0;
        if (i < r) z[i] = (r - i < z[i - l]) ? r - i : z[i - l];   /* copy from inside the Z-box */
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    for (int i = 0; i < n; i++) printf(i ? " %d" : "%d", z[i]);
    printf("\n");
    return 0;
}
