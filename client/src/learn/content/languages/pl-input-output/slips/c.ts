import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

const slips: PackSlips = {
  welcome: {
    space: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char city[50];
    if (!fgets(city, sizeof city, stdin)) return 1;
    city[strcspn(city, "\n")] = '\0';
    printf("Welcome to%s!\n", city);
    return 0;
}
`,
    word: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char city[50];
    if (!fgets(city, sizeof city, stdin)) return 1;
    city[strcspn(city, "\n")] = '\0';
    printf("Welcome to city!\n");
    return 0;
}
`,
    loose: swap(solutions.welcome, ['%s!', '%s !']),
  },
  surname: {
    order: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char first[50];
    if (!fgets(first, sizeof first, stdin)) return 1;
    first[strcspn(first, "\n")] = '\0';
    char last[50];
    if (!fgets(last, sizeof last, stdin)) return 1;
    last[strcspn(last, "\n")] = '\0';
    printf("%s, %s\n", first, last);
    return 0;
}
`,
    comma: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char first[50];
    if (!fgets(first, sizeof first, stdin)) return 1;
    first[strcspn(first, "\n")] = '\0';
    char last[50];
    if (!fgets(last, sizeof last, stdin)) return 1;
    last[strcspn(last, "\n")] = '\0';
    printf("%s , %s\n", last, first);
    return 0;
}
`,
    tight: swap(solutions.surname, ['%s, %s', '%s,%s']),
  },
  area: {
    sum: prog`
#include <stdio.h>

int main(void) {
    int width, height;
    if (scanf("%d %d", &width, &height) != 2) return 1;
    printf("%d\n", width + height);
    return 0;
}
`,
    square: prog`
#include <stdio.h>

int main(void) {
    int width, height;
    if (scanf("%d %d", &width, &height) != 2) return 1;
    printf("%d\n", width * width);
    return 0;
}
`,
  },
  column: {
    narrow: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

    printf("%4d\n", a);
    printf("%4d\n", b);
    printf("%4d\n", c);
    return 0;
}
`,
    left: prog`
#include <stdio.h>

int main(void) {
    // This part reads a, b and c.
    int a, b, c;
    scanf("%d %d %d", &a, &b, &c);

    printf("%-5d\n", a);
    printf("%-5d\n", b);
    printf("%-5d\n", c);
    return 0;
}
`,
  },
  three: {
    two: prog`
#include <stdio.h>

int main(void) {
    long long a, b, c;
    if (scanf("%lld %lld %lld", &a, &b, &c) != 3) return 1;
    printf("%lld\n", a + b);
    return 0;
}
`,
    average: prog`
#include <stdio.h>

int main(void) {
    long long a, b, c;
    if (scanf("%lld %lld %lld", &a, &b, &c) != 3) return 1;
    printf("%lld\n", (a + b + c) / 3);
    return 0;
}
`,
    small: swap(solutions.three, ['    printf("%lld\\n", a + b + c);', '    int sum = (int)(a + b + c);\n    printf("%d\\n", sum);']),
  },
}
export default slips
