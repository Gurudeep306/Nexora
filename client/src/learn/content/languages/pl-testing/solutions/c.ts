import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  changed: prog`
#include <stdio.h>

int main(void) {
    int was, now;
    int changed = 0;
    while (scanf("%d %d", &was, &now) == 2) {
        if (was != now) changed++;
    }
    if (changed == 0) {
        printf("safe\n");
    } else {
        printf("%d changed\n", changed);
    }
    return 0;
}
`,
  differ: prog`
#include <stdio.h>

int slow(int n) {
    int digits = 1;
    while (n >= 10) {
        n /= 10;
        digits++;
    }
    return digits;
}

int quick(int n) {
    if (n < 10) return 1;
    if (n < 100) return 2;
    if (n <= 1000) return 3;
    return 4;
}

int main(void) {
    int top;
    scanf("%d", &top);
    for (int n = 0; n <= top; n++) {
        if (slow(n) != quick(n)) {
            printf("%d\n", n);
            return 0;
        }
    }
    printf("same\n");
    return 0;
}
`,
  ago: prog`
#include <stdio.h>

void print_ago(int minutes) {
    if (minutes == 0) {
        printf("just now\n");
        return;
    }
    int number = minutes;
    const char *unit = "minute";
    if (minutes >= 60) {
        number = minutes / 60;
        unit = "hour";
    }
    const char *ending = number == 1 ? "" : "s";
    printf("%d %s%s ago\n", number, unit, ending);
}

int main(void) {
    int minutes;
    while (scanf("%d", &minutes) == 1) {
        print_ago(minutes);
    }
    return 0;
}
`,
  carts: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char word[20];
    int total = 0;
    while (scanf("%19s", word) == 1) {
        if (strcmp(word, "new") == 0) {
            total = 0;
        } else if (strcmp(word, "end") == 0) {
            printf("%d\n", total);
        } else {
            total += atoi(word);
        }
    }
    return 0;
}
`,
  report: prog`
#include <stdio.h>

int main(void) {
    char name[30];
    int got, want;
    int passed = 0, tests = 0;
    while (scanf("%29s %d %d", name, &got, &want) == 3) {
        tests++;
        if (got == want) {
            passed++;
            printf("ok %s\n", name);
        } else {
            printf("FAIL %s: %d, not %d\n", name, got, want);
        }
    }
    printf("%d of %d passed\n", passed, tests);
    return 0;
}
`,
}
export default solutions
