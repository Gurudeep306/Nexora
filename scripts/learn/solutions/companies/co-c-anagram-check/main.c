#include <stdio.h>

static char a[100005], b[100005];

int main(void) {
    if (scanf("%100004s %100004s", a, b) != 2) return 0;
    int cnt[26] = {0};
    for (int i = 0; a[i]; i++) cnt[a[i] - 'a']++;      /* letters of a */
    for (int i = 0; b[i]; i++) cnt[b[i] - 'a']--;      /* cancel with letters of b */
    int ok = 1;
    for (int k = 0; k < 26; k++) if (cnt[k]) ok = 0;
    printf("%s\n", ok ? "YES" : "NO");
    return 0;
}
