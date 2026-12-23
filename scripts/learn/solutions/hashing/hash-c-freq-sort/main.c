#include <stdio.h>
#include <string.h>

static char s[200005], out[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int cnt[26] = {0}, used[26] = {0}, p = 0;
    for (char *q = s; *q; q++) cnt[*q - 'a']++;
    for (int r = 0; r < 26; r++) {           /* pick the most frequent unused letter, smallest on ties */
        int b = -1;
        for (int c = 0; c < 26; c++) if (!used[c] && (b < 0 || cnt[c] > cnt[b])) b = c;
        used[b] = 1;
        for (int j = 0; j < cnt[b]; j++) out[p++] = (char)('a' + b);
    }
    out[p] = 0;
    puts(out);
    return 0;
}
