#include <stdio.h>

static char a[1100], b[1100];

static long long part(const char *s, int *i) {
    long long v = 0;
    while (s[*i] && s[*i] != '.') v = v * 10 + (s[(*i)++] - '0');
    if (s[*i]) (*i)++;
    return v;
}

int main(void) {
    if (scanf("%1099s %1099s", a, b) != 2) return 0;
    int i = 0, j = 0, r = 0;
    while ((a[i] || b[j]) && r == 0) {
        long long x = part(a, &i), y = part(b, &j);
        if (x != y) r = x < y ? -1 : 1;
    }
    printf("%d\n", r);
    return 0;
}
