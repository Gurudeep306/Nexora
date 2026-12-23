#include <stdio.h>
#include <string.h>

static const char* KEYS[10] = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
static char d[16], path[16];
static int L, cnt = 0, pos = 0;
static char out[1 << 18];

static void go(int i) {
    if (i == L) { memcpy(out + pos, path, L); pos += L; out[pos++] = '\n'; cnt++; return; }
    for (const char* p = KEYS[d[i] - '0']; *p; p++) { path[i] = *p; go(i + 1); }   /* one letter per digit */
}

int main(void) {
    scanf("%s", d);
    L = (int)strlen(d);
    go(0);
    printf("%d\n", cnt);
    fwrite(out, 1, pos, stdout);
    return 0;
}
