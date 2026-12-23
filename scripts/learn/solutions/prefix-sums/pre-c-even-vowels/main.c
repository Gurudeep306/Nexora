#include <stdio.h>
#include <string.h>
#include <limits.h>

static char w[200005];

int main(void) {
    if (scanf("%200004s", w) != 1) return 0;
    int first[32];
    for (int i = 0; i < 32; i++) first[i] = INT_MIN;
    first[0] = -1;
    const char *VOW = "aeiou";
    int mask = 0, best = 0, n = strlen(w);
    for (int j = 0; j < n; j++) {
        const char *p = strchr(VOW, w[j]);
        if (p && *p) mask ^= 1 << (p - VOW);
        if (first[mask] == INT_MIN) first[mask] = j;
        else if (j - first[mask] > best) best = j - first[mask];
    }
    printf("%d\n", best);
    return 0;
}
