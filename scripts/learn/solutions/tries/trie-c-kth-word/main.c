#include <stdio.h>
#include <string.h>

static int nxt[200005][26], sub[200005];
static char isEnd[200005];

int main(void) {
    int n, q, size = 1;
    char w[64];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%63s", w);
        int cur = 0;
        for (int k = 0; w[k]; k++) {
            int c = w[k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
            sub[cur]++;                         /* one more word ends in this subtree */
        }
        isEnd[cur] = 1;
    }
    scanf("%d", &q);
    while (q--) {
        long long k;
        scanf("%63s %lld", w, &k);
        int cur = 0, len = strlen(w);
        for (int i = 0; i < len; i++) if (!(cur = nxt[cur][w[i] - 'a'])) break;
        if (!cur || sub[cur] < k) { puts("-1"); continue; }
        for (;;) {
            if (isEnd[cur]) {
                if (k == 1) break;              /* this node's own word is the k-th */
                k--;
            }
            for (int c = 0; c < 26; c++) {
                int ch = nxt[cur][c];
                if (!ch) continue;
                if (sub[ch] >= k) { w[len++] = 'a' + c; cur = ch; break; }
                k -= sub[ch];                   /* skip this whole branch */
            }
        }
        w[len] = 0;
        puts(w);
    }
    return 0;
}
