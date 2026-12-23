#include <stdio.h>
#include <string.h>

static char s[200005];
static int out[200005];

int main(void) {
    int last[26], start = 0, end = 0, cnt = 0;
    scanf("%200000s", s);
    int n = (int)strlen(s);
    for (int i = 0; i < n; i++) last[s[i] - 'a'] = i;
    for (int i = 0; i < n; i++) {
        if (last[s[i] - 'a'] > end) end = last[s[i] - 'a'];   /* this piece must reach here */
        if (i == end) { out[cnt++] = end - start + 1; start = i + 1; }
    }
    printf("%d\n", cnt);
    for (int i = 0; i < cnt; i++) printf("%d%c", out[i], i + 1 < cnt ? ' ' : '\n');
    return 0;
}
