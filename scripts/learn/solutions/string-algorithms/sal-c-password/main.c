#include <stdio.h>
#include <string.h>

static char s[1000005];
static int z[1000005];

int main(void) {
    if (scanf("%1000004s", s) != 1) return 0;
    int n = strlen(s), l = 0, r = 0;
    for (int i = 1; i < n; i++) {
        z[i] = 0;
        if (i < r) z[i] = (r - i < z[i - l]) ? r - i : z[i - l];
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    int mid = 0;   /* longest prefix seen strictly inside */
    for (int j = 1; j < n; j++) {
        int v = z[j] < n - 1 - j ? z[j] : n - 1 - j;
        if (v > mid) mid = v;
    }
    for (int i = 1; i < n; i++)   /* longest prefix-suffix first */
        if (i + z[i] == n && z[i] <= mid) {
            s[z[i]] = 0;
            printf("%s\n", s);
            return 0;
        }
    printf("NONE\n");
    return 0;
}
