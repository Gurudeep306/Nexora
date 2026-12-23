#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { int pairs, open, close; } Node;
static char s[1000005];
static Node merge(Node L, Node R) {
    int m = L.open < R.close ? L.open : R.close;  /* left's open brackets close the right's */
    Node x = {L.pairs + R.pairs + m, L.open + R.open - m, L.close + R.close - m};
    return x;
}

int main(void) {
    int q;
    if (scanf("%1000004s %d", s, &q) != 2) return 0;
    int n = strlen(s), size = 1;
    while (size < n) size *= 2;
    Node *t = calloc(2 * size, sizeof *t);
    for (int i = 0; i < n; i++) { if (s[i] == '(') t[size + i].open = 1; else t[size + i].close = 1; }
    for (int v = size - 1; v > 0; v--) t[v] = merge(t[2 * v], t[2 * v + 1]);
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        Node left = {0, 0, 0}, right = {0, 0, 0}; /* results from the two sides, kept in order */
        for (int lo = size + l - 1, hi = size + r; lo < hi; lo /= 2, hi /= 2) {
            if (lo & 1) left = merge(left, t[lo++]);
            if (hi & 1) right = merge(t[--hi], right);
        }
        printf("%d\n", 2 * merge(left, right).pairs);
    }
    free(t);
    return 0;
}
