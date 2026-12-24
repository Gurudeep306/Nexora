#include <stdio.h>

#define B 30
#define NODES (30 * 200002 + 2)
static int nxt[NODES][2], cnt[NODES], size = 1;

static void change(int x, int d) {              /* add d copies of x */
    int cur = 0;
    for (int b = B - 1; b >= 0; b--) {
        int bit = x >> b & 1;
        if (!nxt[cur][bit]) nxt[cur][bit] = size++;
        cur = nxt[cur][bit];
        cnt[cur] += d;
    }
}

static int best(int x) {
    int cur = 0, r = 0;
    for (int b = B - 1; b >= 0; b--) {
        int want = !(x >> b & 1);
        int c = nxt[cur][want];
        if (c && cnt[c] > 0) { cur = c; r |= 1 << b; }   /* a branch counts only if it holds numbers */
        else cur = nxt[cur][!want];
    }
    return r;
}

int main(void) {
    int q, x;
    char op[4];
    change(0, 1);
    scanf("%d", &q);
    while (q--) {
        scanf("%3s %d", op, &x);
        if (op[0] == '+') change(x, 1);
        else if (op[0] == '-') change(x, -1);
        else printf("%d\n", best(x));
    }
    return 0;
}
