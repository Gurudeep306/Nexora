#include <stdio.h>

static char note[100005], mag[100005];

int main(void) {
    if (scanf("%100004s %100004s", note, mag) != 2) return 0;
    int have[26] = {0};
    for (char *p = mag; *p; p++) have[*p - 'a']++;
    for (char *p = note; *p; p++) if (--have[*p - 'a'] < 0) { puts("NO"); return 0; }
    puts("YES");
    return 0;
}
