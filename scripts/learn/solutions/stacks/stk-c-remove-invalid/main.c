#include <stdio.h>

static char s[200005], kill[200005], out[200005];
static int st[200005];

int main(void) {
    scanf("%200000s", s);
    int top = 0, n = 0;
    for (int i = 0; s[i]; i++, n++) {
        if (s[i] == '(') st[top++] = i;
        else if (s[i] == ')') {
            if (top > 0) top--;
            else kill[i] = 1;
        }
    }
    for (int k = 0; k < top; k++) kill[st[k]] = 1;
    int m = 0;
    for (int i = 0; i < n; i++) if (!kill[i]) out[m++] = s[i];
    out[m] = 0;
    puts(m ? out : "EMPTY");
    return 0;
}
