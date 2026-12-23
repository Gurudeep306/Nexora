#include <stdio.h>
#include <string.h>

static char a[200005], b[200005];

// type s onto itself as a stack; returns the length of the result
static int typed(char *s) {
    int top = 0;
    for (int i = 0; s[i] && s[i] != '\n'; i++) {
        if (s[i] == '#') { if (top > 0) top--; }
        else if (s[i] >= 'a' && s[i] <= 'z') s[top++] = s[i];
    }
    s[top] = 0;
    return top;
}

int main(void) {
    if (!fgets(a, sizeof a, stdin)) return 0;
    if (!fgets(b, sizeof b, stdin)) b[0] = 0;
    int la = typed(a), lb = typed(b);
    puts(la == lb && strcmp(a, b) == 0 ? "YES" : "NO");
    return 0;
}
