#include <stdio.h>

static char s[200005], ch[200005];
static int cnt[200005];

int main(void) {
    int k;
    scanf("%200000s %d", s, &k);
    int top = 0;
    for (int i = 0; s[i]; i++) {
        if (top > 0 && ch[top - 1] == s[i]) {
            if (++cnt[top - 1] == k) top--;
        } else { ch[top] = s[i]; cnt[top] = 1; top++; }
    }
    if (top == 0) { puts("EMPTY"); return 0; }
    for (int i = 0; i < top; i++) for (int j = 0; j < cnt[i]; j++) putchar(ch[i]);
    putchar('\n');
    return 0;
}
