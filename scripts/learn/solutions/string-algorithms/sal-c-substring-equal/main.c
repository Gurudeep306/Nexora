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
        int a, b, c, d;
        if (scanf("%d %d %d %d", &a, &b, &c, &d) != 4) break;
        int ok = b - a == d - c && get(h1, p1, M1, a, b) == get(h1, p1, M1, c, d) &&
                 get(h2, p2, M2, a, b) == get(h2, p2, M2, c, d);
        puts(ok ? "YES" : "NO");
    }
    return 0;
}
