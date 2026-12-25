import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  message: prog`
#include <stdio.h>
#include <string.h>

struct student {
    const char *name;
    int mark;
};

struct student students[] = {{"Asha", 82}, {"Ravi", 74}, {"Meena", 91}};

struct student *find(const char *name) {
    for (int i = 0; i < 3; i++)
        if (strcmp(students[i].name, name) == 0) return &students[i];
    return NULL;
}

int main(void) {
    int n;
    char name[20];
    if (scanf("%d", &n) != 1) return 1;
    while (n-- > 0 && scanf("%19s", name) == 1) {
        struct student *s = find(name);
        if (s == NULL) printf("unknown\n");
        else printf("%d\n", s->mark);
    }
    return 0;
}
`,
  repeat: prog`
#include <stdio.h>

int smallest(const int xs[], int n) {
    int best = xs[0];
    for (int i = 0; i < n; i++) {
        if (xs[i] < best) best = xs[i];
    }
    return best;
}

int main(void) {
    int n, xs[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%d", &xs[i]) != 1) return 1;
    printf("%d\n", smallest(xs, n));
    return 0;
}
`,
  look: prog`
#include <stdio.h>

int streak(const int marks[], int n) {
    int run = 0;
    int best = 0;
    for (int i = 0; i < n; i++) {
        if (marks[i] >= 40) {
            run++;
            if (run > best) best = run;
        } else {
            run = 0;
        }
    }
    return best;
}

int main(void) {
    int n, marks[100];
    if (scanf("%d", &n) != 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%d", &marks[i]) != 1) return 1;
    printf("%d\n", streak(marks, n));
    return 0;
}
`,
  halve: prog`
#include <stdio.h>

int subtotal(int count, int price) {
    return count * price;
}

int discount(int amount) {
    if (amount >= 100) return amount - amount / 10;
    return amount;
}

int delivery(int amount) {
    if (amount >= 200) return amount;
    return amount + 20;
}

int main(void) {
    int count, price;
    if (scanf("%d %d", &count, &price) != 2) return 1;
    printf("%d\n", delivery(discount(subtotal(count, price))));
    return 0;
}
`,
  tests: prog`
#include <stdio.h>

int price(int age) {
    if (age < 5) return 0;
    if (age < 18) return 50;
    if (age < 65) return 100;
    return 70;
}

int main(void) {
    int age;
    if (scanf("%d", &age) != 1) return 1;
    printf("%d\n", price(age));
    return 0;
}
`,
}
export default solutions
