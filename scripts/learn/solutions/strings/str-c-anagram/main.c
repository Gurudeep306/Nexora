#include <stdio.h>

static char a[100005 + 8], b[100005 + 8];

int main(void) {
    if (scanf("%100005s %100005s", a, b) != 2) return 0;
    int cnt[26] = {0}, ok = 1;
    for (int i = 0; a[i]; i++) cnt[a[i] - 'a']++;
    for (int i = 0; b[i]; i++) cnt[b[i] - 'a']--;
    for (int k = 0; k < 26; k++) if (cnt[k]) ok = 0;
    puts(ok ? "YES" : "NO");
    return 0;
}
