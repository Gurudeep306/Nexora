#include <stdio.h>
#include <string.h>

static char s[200005];
static int r[400010], d[400010];      /* each senator is re-queued at most once per ban, total < 2n */

int main(void) {
    scanf("%200000s", s);
    int n = strlen(s), rh = 0, rt = 0, dh = 0, dt = 0;
    for (int i = 0; i < n; i++) {
        if (s[i] == 'R') r[rt++] = i;
        else d[dt++] = i;
    }
    while (rh < rt && dh < dt) {
        int a = r[rh++], b = d[dh++];
        if (a < b) r[rt++] = a + n;     /* R acts first and bans b; a acts again next round */
        else d[dt++] = b + n;
    }
    puts(rh < rt ? "Radiant" : "Dire");
    return 0;
}
