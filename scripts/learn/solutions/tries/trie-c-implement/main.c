#include <stdio.h>
#include <string.h>

static int nxt[200005][26], size = 1;
static char isEnd[200005];

static int walk(const char *s) {                /* the node for s, or -1 */
    int cur = 0;
    for (; *s; s++) {
        cur = nxt[cur][*s - 'a'];
        if (!cur) return -1;
    }
    return cur;
}

int main(void) {
    int q;
    char op[8], w[64];
    scanf("%d", &q);
    while (q--) {
        scanf("%7s %63s", op, w);
        if (!strcmp(op, "insert")) {
            int cur = 0;
            for (int k = 0; w[k]; k++) {
                int c = w[k] - 'a';
                if (!nxt[cur][c]) nxt[cur][c] = size++;
                cur = nxt[cur][c];
            }
            isEnd[cur] = 1;                     /* the star */
        } else {
            int node = walk(w);
            int yes = !strcmp(op, "search") ? node >= 0 && isEnd[node] : node >= 0;
            puts(yes ? "YES" : "NO");
        }
    }
    return 0;
}
