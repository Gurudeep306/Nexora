#include <stdio.h>

static char note[100005 + 8], mag[100005 + 8];

int main(void) {
    if (scanf("%100005s %100005s", note, mag) != 2) return 0;
    int cnt[26] = {0}, ok = 1;
    for (int i = 0; mag[i]; i++) cnt[mag[i] - 'a']++;
    for (int i = 0; note[i] && ok; i++)
        if (--cnt[note[i] - 'a'] < 0) ok = 0;
    puts(ok ? "YES" : "NO");
    return 0;
}
