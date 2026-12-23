#include <stdio.h>
#include <string.h>

char p[2005], t[2005];
char prv[2005], cur[2005];

int main(void) {
    scanf("%2004s %2004s", p, t);
    int n = strlen(p), m = strlen(t);
    prv[0] = 1;                                          /* empty matches empty */
    for (int i = 0; i < n; i++) {
        char c = p[i];
        cur[0] = prv[0] && c == '*';
        for (int j = 1; j <= m; j++) {
            if (c == '*') cur[j] = prv[j] || cur[j - 1];         /* empty run, or eat t[j] */
            else cur[j] = (c == '?' || c == t[j - 1]) && prv[j - 1];
        }
        memcpy(prv, cur, m + 1);
    }
    puts(prv[m] ? "YES" : "NO");
    return 0;
}
