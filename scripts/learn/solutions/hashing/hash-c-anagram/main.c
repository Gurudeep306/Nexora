#include <stdio.h>

static char a[100005], b[100005];

int main(void) {
    if (scanf("%100004s %100004s", a, b) != 2) return 0;
    int d[26] = {0};
    for (char *p = a; *p; p++) d[*p - 'a']++;
    for (char *p = b; *p; p++) d[*p - 'a']--;
    int ok = 1;
    for (int i = 0; i < 26; i++) if (d[i]) ok = 0;
    puts(ok ? "YES" : "NO");
    return 0;
}
