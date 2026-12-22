import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  welcome: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char city[50];
    if (!fgets(city, sizeof city, stdin)) return 1;
    city[strcspn(city, "\n")] = '\0';
    printf("Welcome to %s!\n", city);
    return 0;
}
`,
  surname: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char first[50];
    if (!fgets(first, sizeof first, stdin)) return 1;
    first[strcspn(first, "\n")] = '\0';
    char last[50];
    if (!fgets(last, sizeof last, stdin)) return 1;
    last[strcspn(last, "\n")] = '\0';
    printf("%s, %s\n", last, first);
    return 0;
}
`,
  area: prog`
#include <stdio.h>

int main(void) {
    int width, height;
    if (scanf("%d %d", &width, &height) != 2) return 1;
    printf("%d\n", width * height);
    return 0;
}
`,
  column: prog`
#include <stdio.h>

int main(void) {
    printf("%5d\n", 5);
    printf("%5d\n", 50);
    printf("%5d\n", 500);
    return 0;
}
`,
  three: prog`
#include <stdio.h>

int main(void) {
    long long a, b, c;
    if (scanf("%lld %lld %lld", &a, &b, &c) != 3) return 1;
    printf("%lld\n", a + b + c);
    return 0;
}
`,
}
export default solutions
