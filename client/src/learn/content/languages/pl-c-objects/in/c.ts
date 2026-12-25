import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Object style in C. Outputs and messages are recorded from real runs. */

const STACK_H = prog`
#ifndef STACK_H
#define STACK_H

typedef struct Stack Stack;    // no fields here

Stack *stack_create(void);
void stack_push(Stack *s, int x);
int stack_size(const Stack *s);
void stack_destroy(Stack *s);

#endif
`

const STACK_C = prog`
#include <stdlib.h>
#include "stack.h"

struct Stack { int n, items[100]; };    // only this file knows

Stack *stack_create(void) {
    return calloc(1, sizeof(Stack));
}

void stack_push(Stack *s, int x) {
    if (s->n < 100) s->items[s->n++] = x;
}

int stack_size(const Stack *s) {
    return s->n;
}

void stack_destroy(Stack *s) {
    free(s);
}
`

const pack: LangPack = {
  lang: 'c',
  animations: {
    'pl-c-obj-self': prog`
struct Account { int money; };

void add(struct Account *acc,
         int x) {          // @call
    acc->money += x;       // @add
}

struct Account asha = {100},
               ravi = {100}; // @start
add(&asha, {=a});
add(&ravi, {=b});
printf("%d %d\n", asha.money,
       ravi.money);        // @after
`,
    'pl-c-obj-hide': prog`
// stack.h
typedef struct Stack Stack; // @head
void push(Stack *s, int x);
int pop(Stack *s);

// stack.c
struct Stack {             // @inside
    int n, items[100];
};

// main.c
{=w};                      // @use,ok,no
// main knows only stack.h  @after
`,
    'pl-c-obj-life': prog`
Person *create(char *s) {  // @start
    Person *p =
      malloc(sizeof *p);   // @one
    p->name =
      malloc(strlen(s) + 1);
    strcpy(p->name, s);    // @two
    return p;              // @use
}
void destroy(Person *p) {
    free(p->name);         // @letters
    free(p);               // @struct
}
// p = create("{=name}")   @after
`,
    'pl-c-obj-table': prog`
// a->speak: an address     @start
for (int i = 0; i < n; i++) {
    struct Animal *a = all[i]; // @next
    a->speak(a);           // @speak
}
// {=s}: one loop          @after
`,
  },
  syntax: {
    methods: [
      'typedef struct { int n; } ',
      ['Counter', 'the data'],
      ';\n\nvoid ',
      ['counter_', 'the prefix says which type it is for'],
      'hit(',
      ['Counter *c', 'which one is meant'],
      ') { c->n++; }\nint counter_get(',
      ['const Counter *c', 'this one only looks'],
      ') { return c->n; }\n\nCounter a = {0};\n',
      ['counter_hit(&a);', 'elsewhere: a.hit()'],
    ],
    hide: [
      '// stack.h\n',
      ['typedef struct Stack Stack;', 'there is such a type; no more is said'],
      '\n',
      ['Stack *stack_create(void);', 'main can only get a pointer'],
      '\nvoid stack_push(Stack *s, int x);\n\n// stack.c\n#include "stack.h"\n',
      ['struct Stack { int n, items[100]; };', 'the fields, for this file alone'],
      '\n',
      ['static', 'a helper no other file can call'],
      ' void grow(Stack *s) { … }',
    ],
    life: [
      'Person *',
      ['person_create', 'makes one that is ready to use'],
      '(const char *name);\nvoid ',
      ['person_destroy', 'gives back all that create took'],
      '(Person *p) {\n    ',
      ['if (p == NULL) return;', 'so it may be called with NULL'],
      '\n    ',
      ['free(p->name);', 'what is inside first'],
      '\n    ',
      ['free(p);', 'then the struct'],
      '\n}',
    ],
    table: [
      'typedef struct Animal {\n    const char *name;\n    void ',
      ['(*speak)', 'a field that holds a function'],
      '(',
      ['const struct Animal *', 'it is told who speaks'],
      ');\n} Animal;\n\nvoid bark(const Animal *a) { printf("%s: bhow\\n", a->name); }\n\nAnimal d = {"Moti", ',
      ['bark', 'no brackets: store it, do not call it'],
      '};\n',
      ['d.speak(&d);', 'call what is in the field'],
    ],
  },
  bridge: {},
  projects: {
    stack: {
      files: [
        {
          name: 'main.c',
          code: prog`
#include <stdio.h>
#include "stack.h"

int main(void) {
    Stack *s = stack_create();
    if (s == NULL) return 1;
    stack_push(s, 4);
    stack_push(s, 7);
    printf("%d on the stack\n", stack_size(s));
    stack_destroy(s);
    return 0;
}
`,
        },
        { name: 'stack.h', code: STACK_H },
        { name: 'stack.c', code: STACK_C },
      ],
      run: [
        { cmd: 'gcc main.c stack.c -o app', out: '' },
        { cmd: './app', out: '2 on the stack\n' },
      ],
    },
  },
  labs: {
    two: {
      code: prog`
#include <stdio.h>

typedef struct { int n; } Counter;

void hit(Counter *c) {
    c->n++;
}

int main(void) {
    Counter a = {0}, b = {0};
    hit(&a);
    hit(&b);
    hit(&a);
    printf("%d %d\n", a.n, b.n);
    return 0;
}
`,
      out: '2 1\n',
    },
    pointer: {
      code: prog`
#include <stdio.h>

struct Box;    // that is all

int main(void) {
    struct Box *b = NULL;
    printf("%zu\n", sizeof b);
    return 0;
}
`,
      out: '8\n',
    },
    blocks: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char *name; } Person;

int blocks = 0;
void *get(size_t n) { blocks++; return malloc(n); }
void give(void *p) { blocks--; free(p); }

Person *person_create(const char *name) {
    Person *p = get(sizeof *p);
    if (p == NULL) return NULL;
    p->name = get(strlen(name) + 1);
    if (p->name != NULL) strcpy(p->name, name);
    return p;
}

void person_destroy(Person *p) {
    give(p->name);
    give(p);
}

int main(void) {
    Person *p = person_create("asha");
    if (p == NULL) return 1;
    printf("%d\n", blocks);
    person_destroy(p);
    printf("%d\n", blocks);
    return 0;
}
`,
      out: '2\n0\n',
    },
    swap: {
      code: prog`
#include <stdio.h>

typedef struct { void (*speak)(void); } Animal;

void bhow(void) { printf("bhow\n"); }
void meow(void) { printf("meow\n"); }

int main(void) {
    Animal d = {bhow};
    d.speak();
    d.speak = meow;
    d.speak();
    return 0;
}
`,
      out: 'bhow\nmeow\n',
    },
  },
  breaks: {
    shared: {
      code: prog`
#include <stdio.h>

typedef struct { const char *name; } Score;

int points;

void score_set(Score *s, int x) {
    if (s != NULL) points = x;
}

int main(void) {
    Score a = {"asha"}, b = {"ravi"};
    score_set(&a, 1);
    score_set(&b, 5);
    printf("%s %d\n", a.name, points);
    printf("%s %d\n", b.name, points);
    return 0;
}
`,
      line: 5,
      kind: 'wrong',
      shows: 'asha 5\nravi 5\n',
      why: 'points stands outside the struct, so there is only one for everybody. Make it a field.',
      fix: prog`
#include <stdio.h>

typedef struct { const char *name; int points; } Score;

void score_set(Score *s, int x) {
    if (s != NULL) s->points = x;
}

int main(void) {
    Score a = {"asha", 0}, b = {"ravi", 0};
    score_set(&a, 1);
    score_set(&b, 5);
    printf("%s %d\n", a.name, a.points);
    printf("%s %d\n", b.name, b.points);
    return 0;
}
`,
      out: 'asha 1\nravi 5\n',
    },
    peek: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

// what stack.h says
typedef struct Stack Stack;
Stack *stack_create(void);
void stack_push(Stack *s, int x);
int stack_size(const Stack *s);

int main(void) {
    Stack *s = stack_create();
    stack_push(s, 4);
    printf("%d\n", s->n);
    free(s);
    return 0;
}

// what stack.c says
struct Stack { int n, items[100]; };
Stack *stack_create(void) { return calloc(1, sizeof(Stack)); }
void stack_push(Stack *s, int x) { s->items[s->n++] = x; }
int stack_size(const Stack *s) { return s->n; }
`,
      line: 13,
      kind: 'compile',
      shows: 'error: invalid use of incomplete typedef ‘Stack’',
      match: 'invalid use of incomplete typedef',
      why: 'At that line only the name Stack is known, not its fields. Ask with the function that is there for it.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

// what stack.h says
typedef struct Stack Stack;
Stack *stack_create(void);
void stack_push(Stack *s, int x);
int stack_size(const Stack *s);

int main(void) {
    Stack *s = stack_create();
    stack_push(s, 4);
    printf("%d\n", stack_size(s));
    free(s);
    return 0;
}

// what stack.c says
struct Stack { int n, items[100]; };
Stack *stack_create(void) { return calloc(1, sizeof(Stack)); }
void stack_push(Stack *s, int x) { s->items[s->n++] = x; }
int stack_size(const Stack *s) { return s->n; }
`,
      out: '1\n',
    },
    gone: {
      code: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct { const char *name; int age; } Person;

Person *person_create(const char *name, int age) {
    Person p = {name, age};
    return &p;
}

int main(void) {
    Person *p = person_create("asha", 20);
    printf("%s is %d\n", p->name, p->age);
    free(NULL);
    return 0;
}
`,
      line: [7, 8],
      kind: 'runtime',
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'p lives in the function and is gone when it returns. What main gets leads nowhere. malloc makes one that stays.',
      fix: prog`
#include <stdio.h>
#include <stdlib.h>

typedef struct { const char *name; int age; } Person;

Person *person_create(const char *name, int age) {
    Person *p = malloc(sizeof *p);
    if (p != NULL) *p = (Person){name, age};
    return p;
}

int main(void) {
    Person *p = person_create("asha", 20);
    if (p == NULL) return 1;
    printf("%s is %d\n", p->name, p->age);
    free(p);
    return 0;
}
`,
      out: 'asha is 20\n',
    },
    empty: {
      code: prog`
#include <stdio.h>

typedef struct { const char *name; void (*speak)(void); } Animal;

void bhow(void) { printf("bhow\n"); }

int main(void) {
    Animal all[] = {{.name = "fish"}, {"dog", bhow}};
    for (int i = 0; i < 2; i++) {
        all[i].speak();
    }
    return 0;
}
`,
      line: 10,
      kind: 'runtime',
      shows: 'Segmentation fault (core dumped)',
      match: 'Segmentation fault',
      why: 'The field speak of the fish was never set, so it is NULL. Calling NULL is a crash. Ask first.',
      fix: prog`
#include <stdio.h>

typedef struct { const char *name; void (*speak)(void); } Animal;

void bhow(void) { printf("bhow\n"); }

int main(void) {
    Animal all[] = {{.name = "fish"}, {"dog", bhow}};
    for (int i = 0; i < 2; i++) {
        if (all[i].speak != NULL) all[i].speak();
        else printf("(quiet)\n");
    }
    return 0;
}
`,
      out: '(quiet)\nbhow\n',
    },
  },
  arrange: {
    destroy: {
      before: '#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct { char *name; } Person;\n\nvoid give(void *p, const char *what) {\n    printf("%s\\n", what);\n    free(p);\n}\n',
      lines: ['void person_destroy(Person *p) {', '    if (p == NULL) return;', '    give({{p->name|p}}, "letters");', '    give({{p|p->name}}, "struct");', '}'],
      after: '\nint main(void) {\n    person_destroy(NULL);\n    Person *p = malloc(sizeof *p);\n    if (p == NULL) return 1;\n    p->name = malloc(5);\n    person_destroy(p);\n    return 0;\n}',
      out: 'letters\nstruct\n',
    },
    loop: {
      before:
        '#include <stdio.h>\n\ntypedef struct { void (*speak)(void); } Animal;\n\nvoid bhow(void) { printf("bhow\\n"); }\nvoid meow(void) { printf("meow\\n"); }\n\nint main(void) {\n    Animal dog = {bhow}, cat = {meow};\n    Animal *all[] = {&dog, &cat, &dog};',
      lines: ['    for (int i = 0; i < 3; i++) {', '        Animal *a = {{all[i]|&all[i]}};', '        a->{{speak()|speak}};', '    }'],
      after: '    return 0;\n}',
      out: 'bhow\nmeow\nbhow\n',
    },
  },
  makes: {
    account: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

typedef struct { int money; } Account;

bool account_take(Account *a, int x) {
    // your code here
    return a->money == x;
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
      idiom: 'Refuse first, then change. So the account is never half done.',
    },
    stack: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

// what stack.h says
typedef struct Stack Stack;
Stack *stack_create(void);
void stack_push(Stack *s, int x);
bool stack_pop(Stack *s, int *x);    // false if it is empty

bool stack_top(Stack *s, int *x) {
    // your code here
    return s == NULL && x == NULL;
}

int main(void) {
    Stack *s = stack_create();
    int n, x = 0, left = 0;
    if (s == NULL || scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n && scanf("%d", &x) == 1; i++) stack_push(s, x);
    x = 0;
    if (stack_top(s, &x)) printf("top %d\n", x);
    else printf("empty\n");
    while (stack_pop(s, &x)) left++;
    printf("%d left\n", left);
    free(s);
    return 0;
}

// what stack.c says
struct Stack { int n, items[100]; };
Stack *stack_create(void) { return calloc(1, sizeof(Stack)); }
void stack_push(Stack *s, int x) { if (s->n < 100) s->items[s->n++] = x; }
bool stack_pop(Stack *s, int *x) {
    if (s->n == 0) return false;
    *x = s->items[--s->n];
    return true;
}
`,
      idiom: 'A function built only from what stack.h offers still works when the inside of stack.c changes.',
    },
    create: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char *name; } Person;

Person *person_create(const char *name) {
    // your code here
    return strlen(name) > 0 ? NULL : NULL;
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
      idiom: '`strdup(name)` does malloc and strcpy in one. It is in POSIX, and in C since C23.',
    },
    pay: {
      starter: prog`
#include <stdio.h>
#include <string.h>

typedef struct { int (*price)(int); } Customer;

int full(int p) { return p; }

Customer make(const char *word) {
    Customer c = {full};
    // your code here
    if (strcmp(word, "") == 0) printf("no word\n");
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
      idiom: 'With many kinds, an array of `{word, function}` pairs reads better than a row of ifs.',
    },
  },
}
export default pack
