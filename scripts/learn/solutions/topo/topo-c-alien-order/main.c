#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int k;
    if (scanf("%d", &k) != 1) return 0;
    static char buf[2][200005];
    int present[26] = {0}, adj[26][26] = {{0}}, bad = 0;
    for (int i = 0; i < k; i++) {
        char *b = buf[i & 1], *a = buf[(i & 1) ^ 1];
        scanf("%200004s", b);
        for (char *p = b; *p; p++) present[*p - 'a'] = 1;
        if (i == 0) continue;
        size_t la = strlen(a), lb = strlen(b), len = la < lb ? la : lb, j = 0;
        while (j < len && a[j] == b[j]) j++;
        if (j < len) adj[a[j] - 'a'][b[j] - 'a'] = 1; // the first difference
        else if (la > lb) bad = 1;                     // "abc" before "ab"
    }
    int ind[26] = {0}, done[26] = {0}, total = 0, len = 0;
    for (int x = 0; x < 26; x++) for (int y = 0; y < 26; y++) if (adj[x][y]) ind[y]++;
    for (int x = 0; x < 26; x++) total += present[x];
    char out[27];
    for (;;) {
        int pick = -1; // the smallest free letter (26 letters, so a scan is enough)
        for (int x = 0; x < 26; x++) if (present[x] && !done[x] && ind[x] == 0) { pick = x; break; }
        if (pick < 0) break;
        done[pick] = 1;
        out[len++] = 'a' + pick;
        for (int y = 0; y < 26; y++) if (adj[pick][y]) ind[y]--;
    }
    out[len] = 0;
    printf("%s\n", bad || len < total ? "IMPOSSIBLE" : out);
    return 0;
}
