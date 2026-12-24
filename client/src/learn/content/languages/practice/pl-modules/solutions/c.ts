import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  lock: prog`
#include <stdio.h>

// ---- the module ----
static const int code = 4711;
static int tries = 0;    // wrong ones in a row

const char *attempt(int number) {
    if (tries == 3) {
        return "locked";
    }
    if (number == code) {
        tries = 0;
        return "open";
    }
    tries++;
    return "wrong";
}

// ---- main ----
int main(void) {
    int number;
    while (scanf("%d", &number) == 1) {
        printf("%s\n", attempt(number));
    }
    return 0;
}
`,
  clash: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    char names[50][20], owners[50][20];    // each name, and the module that had it first
    bool clash[50] = {false};
    int n = 0;

    // This part reads one word after the other, and cuts it at the dot.
    char module[20], name[20];
    while (scanf(" %19[^.].%19s", module, name) == 2) {
        int i = 0;
        while (i < n && strcmp(names[i], name) != 0) i++;
        if (i == n) {
            strcpy(names[n], name);
            strcpy(owners[n], module);
            n++;
        } else if (strcmp(owners[i], module) != 0) {
            clash[i] = true;
        }
    }

    int found = 0;
    for (int i = 0; i < n; i++) {
        if (clash[i]) {
            printf("%s\n", names[i]);
            found++;
        }
    }
    if (found == 0) printf("no clash\n");
    return 0;
}
`,
  newer: prog`
#include <stdio.h>

// below 0 if a is older, above 0 if a is newer, 0 if they are the same
int compare(const char *a, const char *b) {
    int x[3], y[3];
    sscanf(a, "%d.%d.%d", &x[0], &x[1], &x[2]);
    sscanf(b, "%d.%d.%d", &y[0], &y[1], &y[2]);
    for (int i = 0; i < 3; i++) {
        if (x[i] != y[i]) {
            return x[i] - y[i];
        }
    }
    return 0;
}

int main(void) {
    char a[30], b[30];
    if (scanf("%29s %29s", a, b) != 2) return 1;
    int result = compare(a, b);
    printf("%s\n", result == 0 ? "same" : result > 0 ? a : b);
    return 0;
}
`,
  'load-order': prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

struct module {
    char name[20];
    char needs[10][20];
    int count;       // how many it needs
    bool loaded;
};

struct module modules[50];
int n = 0;

// This part gives the module with that name. A new one needs nothing.
struct module *find(const char *name) {
    for (int i = 0; i < n; i++)
        if (strcmp(modules[i].name, name) == 0) return &modules[i];
    strcpy(modules[n].name, name);
    n++;
    return &modules[n - 1];
}

void load(struct module *m) {
    if (m->loaded) {
        return;
    }
    for (int i = 0; i < m->count; i++) {
        load(find(m->needs[i]));
    }
    printf("%s\n", m->name);
    m->loaded = true;
}

int main(void) {
    // This part reads the lines.
    char line[200];
    while (fgets(line, sizeof line, stdin) != NULL) {
        struct module *m = NULL;
        for (char *w = strtok(line, " \n"); w != NULL; w = strtok(NULL, " \n")) {
            if (m == NULL) m = find(w);
            else strcpy(m->needs[m->count++], w);
        }
    }
    load(&modules[0]);
    return 0;
}
`,
}
export default solutions
