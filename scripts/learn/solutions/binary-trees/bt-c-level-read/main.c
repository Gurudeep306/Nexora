#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXM 200005

long long val[MAXM];
int L[MAXM], R[MAXM], q[MAXM], st[MAXM], cnt = 0;
char tok[24];

/* reads the next entry: returns 1 and sets *v for a number, 0 for null */
int read_entry(long long* v) {
    if (scanf("%23s", tok) != 1) return 0;
    if (strcmp(tok, "null") == 0) return 0;
    *v = atoll(tok);
    return 1;
}

int make(long long v) {
    val[cnt] = v;
    L[cnt] = R[cnt] = -1;
    return cnt++;
}

int main(void) {
    int m;
    if (scanf("%d", &m) != 1) return 0;
    long long v;
    read_entry(&v);
    int head = 0, tail = 0, i = 1;
    q[tail++] = make(v);
    /* rebuild: each parent in the queue takes the next two entries */
    while (head < tail && i < m) {
        int p = q[head++];
        if (read_entry(&v)) { L[p] = make(v); q[tail++] = L[p]; }
        i++;
        if (i < m) {
            if (read_entry(&v)) { R[p] = make(v); q[tail++] = R[p]; }
            i++;
        }
    }
    /* preorder with an explicit stack (the tree may be deep) */
    int top = 0, first = 1;
    st[top++] = 0;
    while (top > 0) {
        int x = st[--top];
        printf(first ? "%lld" : " %lld", val[x]);
        first = 0;
        if (R[x] >= 0) st[top++] = R[x];
        if (L[x] >= 0) st[top++] = L[x];
    }
    printf("\n");
    return 0;
}
