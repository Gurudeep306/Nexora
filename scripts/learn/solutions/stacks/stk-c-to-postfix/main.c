#include <stdio.h>
#include <ctype.h>

static char s[200005], out[200005], ops[200005];

static int prec(char c) { return c == '^' ? 3 : (c == '*' || c == '/') ? 2 : 1; }

int main(void) {
    scanf("%200000s", s);
    int m = 0, top = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (isalpha((unsigned char)c)) out[m++] = c;
        else if (c == '(') ops[top++] = c;
        else if (c == ')') {
            while (ops[top - 1] != '(') out[m++] = ops[--top];
            top--;
        } else {
            while (top > 0 && ops[top - 1] != '(' &&
                   (prec(ops[top - 1]) > prec(c) || (prec(ops[top - 1]) == prec(c) && c != '^')))
                out[m++] = ops[--top];
            ops[top++] = c;
        }
    }
    while (top > 0) out[m++] = ops[--top];
    out[m] = 0;
    puts(out);
    return 0;
}
