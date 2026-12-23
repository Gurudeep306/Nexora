#include <stdio.h>
#include <string.h>

static char s[100010];

static void rev(int i, int j) {
    while (i < j) { char t = s[i]; s[i++] = s[j]; s[j--] = t; }
}

int main(void) {
    if (!fgets(s, sizeof s, stdin)) return 0;
    int n = strlen(s);
    while (n && (s[n - 1] == '\n' || s[n - 1] == '\r')) s[--n] = 0;
    rev(0, n - 1);
    for (int i = 0; i < n;) {
        int j = i;
        while (j < n && s[j] != ' ') j++;
        rev(i, j - 1);
        i = j + 1;
    }
    puts(s);
    return 0;
}
