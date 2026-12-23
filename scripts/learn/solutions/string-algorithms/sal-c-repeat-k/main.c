#include <stdio.h>
#include <string.h>

#define MAXN 200010

/* Suffix array by prefix doubling with counting sort (cyclic shifts of s + '$').
   s has room for one more char; sa receives n entries. */
static int P[MAXN + 1], C[MAXN + 1], PN[MAXN + 1], CN[MAXN + 1], CNT[MAXN + 260], RK[MAXN];

void suffix_array(char* s, int len, int* sa) {
    int n = len + 1, classes = 1;
    s[len] = '$';                                   /* smaller than every letter */
    for (int i = 0; i < 256; i++) CNT[i] = 0;
    for (int i = 0; i < n; i++) CNT[(unsigned char)s[i]]++;
    for (int i = 1; i < 256; i++) CNT[i] += CNT[i - 1];
    for (int i = 0; i < n; i++) P[--CNT[(unsigned char)s[i]]] = i;
    C[P[0]] = 0;
    for (int i = 1; i < n; i++) {
        if (s[P[i]] != s[P[i - 1]]) classes++;
        C[P[i]] = classes - 1;
    }
    int *c = C, *cn = CN;
    for (int h = 1; h < n; h <<= 1) {
        for (int i = 0; i < n; i++) PN[i] = (P[i] - h + n) % n;   /* already sorted by the second half */
        for (int i = 0; i < classes; i++) CNT[i] = 0;
        for (int i = 0; i < n; i++) CNT[c[PN[i]]]++;
        for (int i = 1; i < classes; i++) CNT[i] += CNT[i - 1];
        for (int i = n - 1; i >= 0; i--) P[--CNT[c[PN[i]]]] = PN[i];   /* stable by the first half */
        cn[P[0]] = 0;
        classes = 1;
        for (int i = 1; i < n; i++) {
            if (c[P[i]] != c[P[i - 1]] || c[(P[i] + h) % n] != c[(P[i - 1] + h) % n]) classes++;
            cn[P[i]] = classes - 1;
        }
        int* t = c; c = cn; cn = t;
        if (classes == n) break;
    }
    s[len] = 0;
    for (int i = 1; i < n; i++) sa[i - 1] = P[i];   /* drop the suffix "$" */
}

/* Kasai: lcp[r] = common prefix of the suffixes at sorted positions r-1 and r. */
void lcp_array(const char* s, int n, const int* sa, int* lcp) {
    int h = 0;
    for (int r = 0; r < n; r++) { RK[sa[r]] = r; lcp[r] = 0; }
    for (int i = 0; i < n; i++) {
        if (RK[i] == 0) { h = 0; continue; }
        int j = sa[RK[i] - 1];
        while (i + h < n && j + h < n && s[i + h] == s[j + h]) h++;
        lcp[RK[i]] = h;
        if (h > 0) h--;
    }
}

static char s[MAXN];
static int sa[MAXN], lcp[MAXN];

static int dq[MAXN];

int main(void) {
    int n, k;
    if (scanf("%d %d %100004s", &n, &k, s) != 3) return 0;
    if (k == 1) { printf("%d\n", n); return 0; }
    suffix_array(s, n, sa);
    lcp_array(s, n, sa, lcp);
    /* k suffixes in a row share the minimum of k - 1 consecutive LCP values. */
    int w = k - 1, best = 0, head = 0, tail = 0;
    for (int r = 1; r < n; r++) {
        while (tail > head && lcp[dq[tail - 1]] >= lcp[r]) tail--;
        dq[tail++] = r;
        if (dq[head] <= r - w) head++;
        if (r >= w && lcp[dq[head]] > best) best = lcp[dq[head]];
    }
    printf("%d\n", best);
    return 0;
}
