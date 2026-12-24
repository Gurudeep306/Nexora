#include <stdio.h>

static int nxt[1000005][10];
static char isEnd[1000005];

int main(void) {
    int n, size = 1, ok = 1;
    char s[16];
    scanf("%d", &n);
    for (int i = 0; i < n && ok; i++) {
        scanf("%15s", s);
        int cur = 0, made = 0;
        for (int k = 0; s[k]; k++) {
            int c = s[k] - '0';
            made = 0;
            if (!nxt[cur][c]) { nxt[cur][c] = size++; made = 1; }
            cur = nxt[cur][c];
            if (isEnd[cur]) ok = 0;             /* an earlier number is a prefix of this one */
        }
        if (!made) ok = 0;                      /* a prefix of (or equal to) an earlier number */
        isEnd[cur] = 1;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
