#include <stdio.h>
#include <string.h>
#include <ctype.h>

static char s[200010];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) return 0;
    int n = strlen(s);
    while (n && (s[n - 1] == '\n' || s[n - 1] == '\r')) s[--n] = 0;
    int lo = 0, hi = n - 1, ok = 1;
    while (lo < hi) {
        unsigned char a = s[lo], b = s[hi];
        if (!isalnum(a)) lo++;
        else if (!isalnum(b)) hi--;
        else if (tolower(a) != tolower(b)) { ok = 0; break; }
        else { lo++; hi--; }
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
