#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXN 100005

/* node i holds key[i]; L[i] and R[i] are its children (-1 = none); node 0 is the root */
int n;
long long key[MAXN];
int L[MAXN], R[MAXN];

/* insert the keys in input order: walk down, hang the new node on the free side */
void build(void) {
    for (int i = 0; i < n; i++) L[i] = R[i] = -1;
    for (int i = 1; i < n; i++) {
        int cur = 0;
        for (;;) {
            int *next = key[i] < key[cur] ? &L[cur] : &R[cur];
            if (*next < 0) { *next = i; break; }
            cur = *next;
        }
    }
}

int depth[MAXN], st[MAXN], cnt[MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    int top = 0, h = 1;
    depth[0] = 1;
    st[top++] = 0;
    while (top > 0) { /* parents before children: depth = parent's depth + 1 */
        int x = st[--top];
        int kids[2] = {L[x], R[x]};
        for (int k = 0; k < 2; k++) {
            int c = kids[k];
            if (c >= 0) {
                depth[c] = depth[x] + 1;
                if (depth[c] > h) h = depth[c];
                st[top++] = c;
            }
        }
    }
    for (int i = 0; i < n; i++) cnt[depth[i]]++;
    printf("%d\n", h);
    for (int d = 1; d <= h; d++) printf(d == h ? "%d\n" : "%d ", cnt[d]);
    return 0;
}
