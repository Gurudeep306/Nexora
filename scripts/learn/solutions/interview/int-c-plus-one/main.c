#include <stdio.h>
#include <string.h>

static char d[200005];

int main(void) {
    if (scanf("%200003s", d) != 1) return 0;
    int i = (int)strlen(d) - 1;
    while (i >= 0 && d[i] == '9') d[i--] = '0';    /* 9 + 1 = 0, carry left */
    if (i < 0) putchar('1');                         /* all nines: one more digit */
    else d[i]++;
    puts(d);
    return 0;
}
