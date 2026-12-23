#include <stdio.h>
#include <string.h>

char s[5005], w[205][25];
int wl[205];

/* does a dictionary word equal s[j - L .. j - 1]? */
static int word_ends(int j, int L, int k) {
    for (int x = 0; x < k; x++)
        if (wl[x] == L && memcmp(s + j - L, w[x], L) == 0) return 1;
    return 0;
}

char can[5005];

int main(void) {
    int k;
    scanf("%5004s %d", s, &k);
    for (int x = 0; x < k; x++) { scanf("%24s", w[x]); wl[x] = strlen(w[x]); }
    int n = strlen(s);
    can[0] = 1;                                        /* empty prefix */
    for (int j = 1; j <= n; j++)
        for (int L = 1; L <= 20 && L <= j && !can[j]; L++)
            if (can[j - L] && word_ends(j, L, k)) can[j] = 1;   /* last word */
    puts(can[n] ? "YES" : "NO");
    return 0;
}
