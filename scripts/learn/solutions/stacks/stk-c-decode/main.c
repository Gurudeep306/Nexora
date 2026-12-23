#include <stdio.h>
#include <string.h>

#define MAXOUT 400005
static char s[10005];
static char buf[MAXOUT];          /* the whole output is built in place in one buffer */
static int startAt[10005], counts[10005];

int main(void) {
    scanf("%10000s", s);
    int len = 0, top = 0, k = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c >= '0' && c <= '9') k = k * 10 + (c - '0');
        else if (c == '[') { counts[top] = k; startAt[top] = len; top++; k = 0; }
        else if (c == ']') {
            top--;
            int st = startAt[top], piece = len - st;
            for (int t = 1; t < counts[top]; t++) { memcpy(buf + len, buf + st, piece); len += piece; }
        } else buf[len++] = c;
    }
    buf[len] = 0;
    puts(buf);
    return 0;
}
