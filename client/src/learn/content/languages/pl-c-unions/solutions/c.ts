import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  light: prog`
#include <stdio.h>

enum Light { RED, GREEN, AMBER };

enum Light next(enum Light l) {
    return (l + 1) % 3;
}

const char *name(enum Light l) {
    switch (l) {
        case RED: return "red";
        case GREEN: return "green";
        case AMBER: return "amber";
    }
    return "?";
}

int main(void) {
    int times;
    enum Light l = RED;
    if (scanf("%d", &times) != 1) return 1;
    for (int i = 0; i < times; i++) l = next(l);
    printf("%s\n", name(l));
    return 0;
}
`,
  op: prog`
#include <stdio.h>

typedef int (*Op)(int, int);

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }
int mul(int a, int b) { return a * b; }

Op choose(char c) {
    if (c == '+') return add;
    if (c == '-') return sub;
    return mul;
}

int main(void) {
    int a, b;
    char c;
    if (scanf("%d %c %d", &a, &c, &b) != 3) return 1;
    printf("%d\n", choose(c)(a, b));
    return 0;
}
`,
  split: prog`
#include <stdio.h>

int main(void) {
    union { unsigned n; unsigned char c[4]; } u;
    if (scanf("%u", &u.n) != 1) return 1;
    printf("%d %d %d %d\n", u.c[0], u.c[1], u.c[2], u.c[3]);
    return 0;
}
`,
  area: prog`
#include <stdio.h>

typedef struct {
    enum { SQUARE, RECT } kind;
    union {
        int side;
        struct { int w, h; } box;
    };
} Shape;

int area(Shape s) {
    if (s.kind == SQUARE) return s.side * s.side;
    return s.box.w * s.box.h;
}

int main(void) {
    char word[10];
    int sum = 0;
    while (scanf("%9s", word) == 1) {
        Shape s = {.kind = word[0] == 's' ? SQUARE : RECT};
        if (s.kind == SQUARE) {
            if (scanf("%d", &s.side) != 1) return 1;
        } else {
            if (scanf("%d %d", &s.box.w, &s.box.h) != 2) return 1;
        }
        sum += area(s);
    }
    printf("%d\n", sum);
    return 0;
}
`,
}
export default solutions
