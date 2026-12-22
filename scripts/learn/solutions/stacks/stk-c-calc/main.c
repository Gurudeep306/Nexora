#include <stdio.h>
#include <ctype.h>

static char s[200010], ops[200010];
static long long nums[200010];
static int nt = 0, ot = 0;

static int prec(char c) { return (c == '*' || c == '/') ? 2 : 1; }

static void reduce(void) {
    long long b = nums[--nt], a = nums[--nt];
    char op = ops[--ot];
    nums[nt++] = op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b;
}

int main(void) {
    if (!fgets(s, sizeof s, stdin)) return 0;
    for (int i = 0; s[i] && s[i] != '\n'; i++) {
        char c = s[i];
        if (c == ' ') continue;
        if (isdigit((unsigned char)c)) {
            long long v = 0;
            while (isdigit((unsigned char)s[i])) v = v * 10 + (s[i++] - '0');
            i--;
            nums[nt++] = v;
        } else if (c == '(') ops[ot++] = c;
        else if (c == ')') {
            while (ops[ot - 1] != '(') reduce();
            ot--;
        } else {
            while (ot > 0 && ops[ot - 1] != '(' && prec(ops[ot - 1]) >= prec(c)) reduce();
            ops[ot++] = c;
        }
    }
    while (ot > 0) reduce();
    printf("%lld\n", nums[0]);
    return 0;
}
