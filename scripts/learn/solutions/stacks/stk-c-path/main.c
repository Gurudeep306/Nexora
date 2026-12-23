#include <stdio.h>
#include <string.h>

static char s[200005];
static int startAt[200005], lenOf[200005];

int main(void) {
    scanf("%200000s", s);
    int n = strlen(s), top = 0;
    for (int i = 0; i < n;) {
        while (i < n && s[i] == '/') i++;
        int j = i;
        while (j < n && s[j] != '/') j++;
        int L = j - i;
        if (L == 0 || (L == 1 && s[i] == '.')) { i = j; continue; }
        if (L == 2 && s[i] == '.' && s[i + 1] == '.') { if (top > 0) top--; }
        else { startAt[top] = i; lenOf[top] = L; top++; }
        i = j;
    }
    if (top == 0) { puts("/"); return 0; }
    for (int k = 0; k < top; k++) { putchar('/'); fwrite(s + startAt[k], 1, lenOf[k], stdout); }
    putchar('\n');
    return 0;
}
