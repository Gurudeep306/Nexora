#include <stdio.h>
#include <string.h>

static char s[200010];

static int vowel(char c) { return c && strchr("aeiouAEIOU", c) != NULL; }

int main(void) {
    if (scanf("%200005s", s) != 1) return 0;
    int lo = 0, hi = strlen(s) - 1;
    while (lo < hi) {
        if (!vowel(s[lo])) lo++;
        else if (!vowel(s[hi])) hi--;
        else { char t = s[lo]; s[lo++] = s[hi]; s[hi--] = t; }
    }
    puts(s);
    return 0;
}
