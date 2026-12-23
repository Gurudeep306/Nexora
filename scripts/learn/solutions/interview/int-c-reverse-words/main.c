#include <stdio.h>
#include <string.h>

static char s[200005];

static void rev(char *a, int i, int j) {
    while (i < j) { char t = a[i]; a[i++] = a[j]; a[j--] = t; }
}

int main(void) {
    if (!fgets(s, sizeof s, stdin)) return 0;
    int n = strlen(s);
    while (n > 0 && (s[n - 1] == '\n' || s[n - 1] == '\r')) s[--n] = 0;
    rev(s, 0, n - 1);                       /* reverse the whole line ... */
    int first = 1;
    for (int i = 0; i < n;) {
        if (s[i] == ' ') { i++; continue; }
        int j = i;
        while (j < n && s[j] != ' ') j++;
        rev(s, i, j - 1);                   /* ... then each word back */
        printf(first ? "%.*s" : " %.*s", j - i, s + i);
        first = 0;
        i = j;
    }
    printf("\n");
    return 0;
}
