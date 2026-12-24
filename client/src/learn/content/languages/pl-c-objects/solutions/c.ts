import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  account: prog`
#include <stdbool.h>
#include <stdio.h>

typedef struct { int money; } Account;

bool account_take(Account *a, int x) {
    if (x > a->money) return false;
    a->money -= x;
    return true;
}

int main(void) {
    Account a = {100};
    int x;
    while (scanf("%d", &x) == 1) {
        bool ok = account_take(&a, x);
        printf("%s %d\n", ok ? "ok" : "no", a.money);
    }
    return 0;
}
`,
  stack: prog`
#include <stdbool.h>
#include <stdio.h>

typedef struct { int n, items[3]; } Stack;

bool stack_push(Stack *s, int x) {
    if (s->n == 3) return false;
    s->items[s->n++] = x;
    return true;
}

bool stack_pop(Stack *s, int *x) {
    if (s->n == 0) return false;
    *x = s->items[--s->n];
    return true;
}

int main(void) {
    Stack s = {0};
    int x;
    while (scanf("%d", &x) == 1) {
        if (x != 0) {
            if (!stack_push(&s, x)) printf("full\n");
        } else if (stack_pop(&s, &x)) {
            printf("%d\n", x);
        } else {
            printf("empty\n");
        }
    }
    return 0;
}
`,
  create: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char *name; } Person;

Person *person_create(const char *name) {
    Person *p = malloc(sizeof *p);
    if (p == NULL) return NULL;
    p->name = malloc(strlen(name) + 1);
    if (p->name == NULL) {
        free(p);
        return NULL;
    }
    strcpy(p->name, name);
    return p;
}

int main(void) {
    Person *all[20];
    char word[50];
    int n = 0;
    while (n < 20 && scanf("%49s", word) == 1) {
        all[n] = person_create(word);
        if (all[n] == NULL) return 1;
        n++;
    }
    for (int i = 0; i < n; i++) printf("%s\n", all[i]->name);
    return 0;
}
`,
  pay: prog`
#include <stdio.h>
#include <string.h>

typedef struct { int (*price)(int); } Customer;

int full(int p) { return p; }
int half(int p) { return p / 2; }
int less(int p) { return p - 10; }

Customer make(const char *word) {
    Customer c = {full};
    if (strcmp(word, "student") == 0) c.price = half;
    if (strcmp(word, "member") == 0) c.price = less;
    return c;
}

int main(void) {
    char word[20];
    int p;
    if (scanf("%d", &p) != 1) return 1;
    while (scanf("%19s", word) == 1) {
        Customer c = make(word);
        printf("%d\n", c.price(p));
    }
    return 0;
}
`,
}
export default solutions
