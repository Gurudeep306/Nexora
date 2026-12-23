#include <stdio.h>
#include <string.h>

typedef long long ll;
#define M1 67108859LL
#define M2 67108837LL
#define B1 131LL
#define B2 137LL

static char s[100005];
static ll h1[100005], h2[100005], p1[100005], p2[100005];

static ll get(const ll* h, const ll* p, ll M, int l, int r) {   /* s[l..r] */
    return ((h[r + 1] - h[l] * p[r - l + 1]) % M + M) % M;
}

int main(void) {
    int q;
    if (scanf("%100004s %d", s, &q) != 2) return 0;
    int n = strlen(s);
    p1[0] = p2[0] = 1;
    for (int i = 0; i < n; i++) {
        h1[i + 1] = (h1[i] * B1 + s[i]) % M1;
        h2[i + 1] = (h2[i] * B2 + s[i]) % M2;
        p1[i + 1] = p1[i] * B1 % M1;
        p2[i + 1] = p2[i] * B2 % M2;
    }
    while (q--) {
        int i, j;
        if (scanf("%d %d", &i, &j) != 2) break;
        /* Binary search the longest length L whose two pieces have equal hashes. */
        int lo = 0, hi = n - (i > j ? i : j);
        while (lo < hi) {
            int mid = (lo + hi + 1) / 2;
            int same = get(h1, p1, M1, i, i + mid - 1) == get(h1, p1, M1, j, j + mid - 1) &&
                       get(h2, p2, M2, i, i + mid - 1) == get(h2, p2, M2, j, j + mid - 1);
            if (same) lo = mid; else hi = mid - 1;
        }
        printf("%d\n", lo);
    }
    return 0;
}
