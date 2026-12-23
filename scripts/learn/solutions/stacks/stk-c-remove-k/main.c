#include <stdio.h>

static char num[200005], st[200005];

int main(void) {
    int k;
    scanf("%200000s %d", num, &k);
    int top = 0;
    for (int i = 0; num[i]; i++) {
        while (k > 0 && top > 0 && st[top - 1] > num[i]) { top--; k--; }
        st[top++] = num[i];
    }
    top -= k;
    st[top] = 0;
    int s = 0;
    while (s < top && st[s] == '0') s++;
    puts(s == top ? "0" : st + s);
    return 0;
}
