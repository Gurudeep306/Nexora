#include <stdio.h>

static char s[200005], st[200005];

int main(void) {
    scanf("%200000s", s);
    int top = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') { st[top++] = c; continue; }
        char want = c == ')' ? '(' : c == ']' ? '[' : '{';
        if (top == 0 || st[top - 1] != want) { puts("NO"); return 0; }
        top--;
    }
    puts(top == 0 ? "YES" : "NO");
    return 0;
}
