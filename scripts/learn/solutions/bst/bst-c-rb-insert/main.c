#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 100005

long long key[MAXN];
int L[MAXN], R[MAXN], P[MAXN], st[MAXN];
char red[MAXN];
int root = -1;

/* rotate left at x: its right child y takes its place */
void rot_left(int x) {
    int y = R[x];
    R[x] = L[y];
    if (L[y] >= 0) P[L[y]] = x;
    P[y] = P[x];
    if (P[x] < 0) root = y;
    else if (x == L[P[x]]) L[P[x]] = y;
    else R[P[x]] = y;
    L[y] = x;
    P[x] = y;
}

/* rotate right at x: its left child y takes its place */
void rot_right(int x) {
    int y = L[x];
    L[x] = R[y];
    if (R[y] >= 0) P[R[y]] = x;
    P[y] = P[x];
    if (P[x] < 0) root = y;
    else if (x == R[P[x]]) R[P[x]] = y;
    else L[P[x]] = y;
    R[y] = x;
    P[x] = y;
}

void insert(int z) {
    int y = -1, x = root;
    while (x >= 0) { y = x; x = key[z] < key[x] ? L[x] : R[x]; }
    P[z] = y;
    if (y < 0) root = z;
    else if (key[z] < key[y]) L[y] = z;
    else R[y] = z;
    red[z] = 1;
    while (P[z] >= 0 && red[P[z]]) {
        int p = P[z], g = P[p];
        if (p == L[g]) {
            int u = R[g];
            if (u >= 0 && red[u]) {           /* red uncle: recolour, move up */
                red[p] = red[u] = 0;
                red[g] = 1;
                z = g;
            } else {
                if (z == R[p]) {              /* zig-zag: make it a straight line */
                    z = p;
                    rot_left(z);
                    p = P[z];
                }
                red[p] = 0;                   /* straight line: recolour and rotate */
                red[g] = 1;
                rot_right(g);
            }
        } else {
            int u = L[g];
            if (u >= 0 && red[u]) {
                red[p] = red[u] = 0;
                red[g] = 1;
                z = g;
            } else {
                if (z == L[p]) {
                    z = p;
                    rot_right(z);
                    p = P[z];
                }
                red[p] = 0;
                red[g] = 1;
                rot_left(g);
            }
        }
    }
    red[root] = 0;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        scanf("%lld", &key[i]);
        L[i] = R[i] = P[i] = -1;
        insert(i);
    }
    int top = 0, first = 1;
    st[top++] = root;
    while (top > 0) {
        int x = st[--top];
        printf(first ? "%lld%c" : " %lld%c", key[x], red[x] ? 'R' : 'B');
        first = 0;
        if (R[x] >= 0) st[top++] = R[x];
        if (L[x] >= 0) st[top++] = L[x];
    }
    printf("\n");
    return 0;
}
