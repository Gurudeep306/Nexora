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

long long srt[MAXN];
int st[MAXN];

/* inorder of the BST into srt[]: the keys in increasing order */
void inorder_keys(void) {
    int top = 0, k = 0, cur = 0;
    while (cur >= 0 || top > 0) {
        while (cur >= 0) { st[top++] = cur; cur = L[cur]; }
        cur = st[--top];
        srt[k++] = key[cur];
        cur = R[cur];
    }
}

int sd[MAXN], slo[2 * MAXN], shi[2 * MAXN], sdep[2 * MAXN];

int main(void) {
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%lld", &key[i]);
    build();
    int h0 = 0, top = 0;
    st[top] = 0; sd[top++] = 1;
    while (top > 0) {
        top--;
        int x = st[top], d = sd[top];
        if (d > h0) h0 = d;
        if (L[x] >= 0) { st[top] = L[x]; sd[top++] = d + 1; }
        if (R[x] >= 0) { st[top] = R[x]; sd[top++] = d + 1; }
    }
    inorder_keys();
    /* rebuild: middle as root; each range remembers its depth */
    int h1 = 0, first = 1;
    top = 0;
    slo[top] = 0; shi[top] = n - 1; sdep[top++] = 1;
    long long *res = malloc(sizeof(long long) * n);
    int k = 0;
    while (top > 0) {
        top--;
        int lo = slo[top], hi = shi[top], d = sdep[top];
        if (lo > hi) continue;
        int m = (lo + hi) / 2;
        if (d > h1) h1 = d;
        res[k++] = srt[m];
        slo[top] = m + 1; shi[top] = hi; sdep[top++] = d + 1;
        slo[top] = lo; shi[top] = m - 1; sdep[top++] = d + 1;
    }
    printf("%d %d\n", h0, h1);
    for (int j = 0; j < k; j++) { printf(first ? "%lld" : " %lld", res[j]); first = 0; }
    printf("\n");
    free(res);
    return 0;
}
