#include <stdio.h>
#include <string.h>

static int nxt[100005][26];
static char isEnd[100005], s[20005], out[20005];

int main(void) {
    int n, size = 1;
    char w[64];
    scanf("%d", &n);
    for (int i = 0; i < n; i++) {
        scanf("%63s", w);
        int cur = 0;
        for (int k = strlen(w) - 1; k >= 0; k--) {   /* insert reversed */
            int c = w[k] - 'a';
            if (!nxt[cur][c]) nxt[cur][c] = size++;
            cur = nxt[cur][c];
        }
        isEnd[cur] = 1;
    }
    scanf("%20004s", s);
    int len = strlen(s);
    for (int i = 0; i < len; i++) {
        out[i] = '0';
        int cur = 0;
        for (int j = i; j >= 0; j--) {          /* walk back from the newest letter */
            cur = nxt[cur][s[j] - 'a'];
            if (!cur) break;
            if (isEnd[cur]) { out[i] = '1'; break; }
        }
    }
    out[len] = 0;
    puts(out);
    return 0;
}
