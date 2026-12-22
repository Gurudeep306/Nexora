import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  bigger: prog`
#include <stdio.h>

struct rect {
    int width;
    int height;
};

struct rect bigger(struct rect a, struct rect b) {
    if (b.width * b.height > a.width * a.height) return b;
    return a;
}

int main(void) {
    struct rect a, b;
    if (scanf("%d %d %d %d", &a.width, &a.height, &b.width, &b.height) != 4) return 1;
    struct rect r = bigger(a, b);
    printf("%d %d\n", r.width, r.height);
    return 0;
}
`,
  raised: prog`
#include <stdio.h>

struct student {
    char name[20];
    int mark;
};

struct student raised(struct student s) {
    s.mark = s.mark + 5 > 100 ? 100 : s.mark + 5;
    return s;
}

int main(void) {
    struct student s;
    if (scanf("%19s %d", s.name, &s.mark) != 2) return 1;
    struct student t = raised(s);
    printf("%s %d\n", s.name, s.mark);
    printf("%s %d\n", t.name, t.mark);
    return 0;
}
`,
  top: prog`
#include <stdio.h>

struct student {
    char name[20];
    int mark;
};

struct student top(const struct student students[], int n) {
    struct student best = students[0];
    for (int i = 1; i < n; i++)
        if (students[i].mark > best.mark) best = students[i];
    return best;
}

int main(void) {
    int n;
    struct student students[100];
    if (scanf("%d", &n) != 1 || n < 1 || n > 100) return 1;
    for (int i = 0; i < n; i++)
        if (scanf("%19s %d", students[i].name, &students[i].mark) != 2) return 1;
    struct student best = top(students, n);
    printf("%s %d\n", best.name, best.mark);
    return 0;
}
`,
  seconds: prog`
#include <stdio.h>

enum light { RED, GREEN, YELLOW };

int seconds(enum light light) {
    switch (light) {
    case RED:   return 30;
    case GREEN: return 25;
    default:    return 5;
    }
}

int main(void) {
    int n, total = 0;
    if (scanf("%d", &n) != 1) return 1;
    enum light lights[] = {RED, GREEN, YELLOW};
    for (int i = 0; i < n; i++) total += seconds(lights[i % 3]);
    printf("%d\n", total);
    return 0;
}
`,
}
export default solutions
