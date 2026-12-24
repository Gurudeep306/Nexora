#include <stdio.h>
#include <string.h>

static int nxt[250005][26], size = 1;
static char isEnd[250005];

static int match(int node, const char *p) {
    if (!*p) return isEnd[node];
    if (*p != '.') {
        int c = nxt[node][*p - 'a'];
        return c && match(c, p + 1);
    }
    for (int c = 0; c < 26; c++)                /* a dot: try every child */
        if (nxt[node][c] && match(nxt[node][c], p + 1)) return 1;
    return 0;
}

int main(void) {
    int q;
    char op[8], w[32];
    scanf("%d", &q);
    while (q--) {
        scanf("%7s %31s", op, w);
        if (!strcmp(op, "add")) {
            int cur = 0;
            for (int k = 0; w[k]; k++) {
                int c = w[k] - 'a';
                if (!nxt[cur][c]) nxt[cur][c] = size++;
                cur = nxt[cur][c];
            }
            isEnd[cur] = 1;
        } else {
            puts(match(0, w) ? "YES" : "NO");
        }
    }
    return 0;
}
