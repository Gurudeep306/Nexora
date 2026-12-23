#include <stdio.h>
#include <string.h>

static char a[2005 + 8], b[2005 + 8], aa[4010 + 8];

int main(void) {
    if (scanf("%2005s %2005s", a, b) != 2) return 0;
    strcpy(aa, a);
    strcat(aa, a);
    int ok = strlen(a) == strlen(b) && strstr(aa, b) != NULL;
    puts(ok ? "YES" : "NO");
    return 0;
}
