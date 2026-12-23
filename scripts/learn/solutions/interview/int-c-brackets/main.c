#include <stdio.h>

static char s[200005], st[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int top = 0;                                   /* st: openers still waiting */
    for (char *p = s; *p; p++) {
        char c = *p;
        if (c == '(' || c == '[' || c == '{') { st[top++] = c; continue; }
        char want = c == ')' ? '(' : c == ']' ? '[' : '{';
        if (top == 0 || st[top - 1] != want) { puts("NO"); return 0; }
        top--;
    }
    puts(top == 0 ? "YES" : "NO");
    return 0;
}
