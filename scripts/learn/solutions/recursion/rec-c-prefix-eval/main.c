#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#define MOD 1000000007LL

static char line[3000000];
static char *tok[200005];
static long long st[200005];

int main(void) {
    if (!fgets(line, sizeof line, stdin)) return 0;
    int n = 0;
    for (char *p = strtok(line, " \r\n"); p; p = strtok(NULL, " \r\n")) tok[n++] = p;
    int top = 0;
    for (int i = n - 1; i >= 0; i--) {                       /* right to left */
        char *x = tok[i];
        if (x[1] == '\0' && (x[0] == '+' || x[0] == '-' || x[0] == '*')) {
            long long a = st[--top], b = st[--top];           /* first operand on top */
            long long r = x[0] == '+' ? (a + b) % MOD : x[0] == '-' ? ((a - b) % MOD + MOD) % MOD : a * b % MOD;
            st[top++] = r;
        } else st[top++] = atoll(x) % MOD;
    }
    printf("%lld\n", st[0]);
    return 0;
}
