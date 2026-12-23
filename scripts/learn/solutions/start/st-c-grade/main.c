#include <stdio.h>

int main(void) {
    int m;
    scanf("%d", &m);
    char g;
    if (m >= 90) g = 'A';
    else if (m >= 75) g = 'B';
    else if (m >= 60) g = 'C';
    else if (m >= 40) g = 'D';
    else g = 'F';
    printf("%c\n", g);
    return 0;
}
