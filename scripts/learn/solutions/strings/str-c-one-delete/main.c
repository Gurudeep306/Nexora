#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

static int pal(int i, int j) {
    while (i < j) if (s[i++] != s[j--]) return 0;
    return 1;
}

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    int i = 0, j = (int) strlen(s) - 1;
    while (i < j && s[i] == s[j]) { i++; j--; }
    int ok = i >= j || pal(i + 1, j) || pal(i, j - 1);
    puts(ok ? "YES" : "NO");
    return 0;
}
