#include <stdio.h>

static char a[100005], b[100005];

int main(void) {
    if (scanf("%100000s %100000s", a, b) != 2) return 0;
    int cnt[26] = {0};
    for (char *p = a; *p; p++) cnt[*p - 'a']++;
    for (char *p = b; *p; p++) cnt[*p - 'a']--;
    int ok = 1;
    for (int c = 0; c < 26; c++) if (cnt[c]) ok = 0;
    puts(ok ? "YES" : "NO");
    return 0;
}
