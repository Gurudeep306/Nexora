#include <stdio.h>
#include <string.h>

static int nxt[200005][26], cnt[200005], pass[200005], size = 1;

static int walk(const char *s) {                /* the node for s, or 0 if it does not exist */
    int cur = 0;
    for (; *s; s++) if (!(cur = nxt[cur][*s - 'a'])) return 0;
    return cur;
}

static void change(const char *s, int d) {      /* add d along the path (nodes exist) */
    int cur = 0;
    for (; *s; s++) {
        cur = nxt[cur][*s - 'a'];
        pass[cur] += d;
    }
    cnt[cur] += d;
}

int main(void) {
    int q;
    char op[8], w[64];
    scanf("%d", &q);
    while (q--) {
        scanf("%7s %63s", op, w);
        if (!strcmp(op, "add")) {
            int cur = 0;
            for (int k = 0; w[k]; k++) {
                int c = w[k] - 'a';
                if (!nxt[cur][c]) nxt[cur][c] = size++;
                cur = nxt[cur][c];
            }
            change(w, 1);
        } else if (!strcmp(op, "del")) {
            int node = walk(w);
            if (node && cnt[node] > 0) change(w, -1);
        } else {
            int node = walk(w);
            printf("%d\n", node ? (!strcmp(op, "has") ? cnt[node] : pass[node]) : 0);
        }
    }
    return 0;
}
