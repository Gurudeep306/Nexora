#include <stdio.h>
#include <stdlib.h>

static char s[200005];
static int cmpDesc(const void *a, const void *b) { return *(const int *)b - *(const int *)a; }

int main(void) {
    scanf("%200004s", s);
    int cnt[26] = {0}, f[26], k = 0, used[26], u = 0;
    for (char *p = s; *p; p++) cnt[*p - 'a']++;
    for (int i = 0; i < 26; i++) if (cnt[i]) f[k++] = cnt[i];
    qsort(f, k, sizeof(int), cmpDesc);          /* largest counts first */
    long long dels = 0;
    for (int i = 0; i < k; i++) {
        int x = f[i];
        for (;;) {                               /* slide down to a free count */
            int clash = 0;
            for (int j = 0; j < u; j++) if (used[j] == x) clash = 1;
            if (x == 0 || !clash) break;
            x--; dels++;
        }
        if (x > 0) used[u++] = x;
    }
    printf("%lld\n", dels);
    return 0;
}
