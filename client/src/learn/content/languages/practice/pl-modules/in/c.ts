import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    lock: {
      starter: prog`
#include <stdio.h>

// ---- the module ----
static const int code = 4711;
static int tries = 0;    // wrong ones in a row

const char *attempt(int number) {
    tries++;
    return number == code ? "open" : "wrong";    // your code here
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
      idiom: '`static` in front of `code` and `tries` hides them: no other file can set `tries` back to 0.',
    },
    clash: {
      starter: prog`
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
        // your code here
        strcpy(names[0], name);
        strcpy(owners[0], module);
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
      idiom: 'All public names in C share one room. So libraries put their own name in front: `cart_add`.',
    },
    newer: {
      starter: prog`
#include <stdio.h>

// below 0 if a is older, above 0 if a is newer, 0 if they are the same
int compare(const char *a, const char *b) {
    return a[0] - b[0];    // your code here
}

int main(void) {
    char a[30], b[30];
    if (scanf("%29s %29s", a, b) != 2) return 1;
    int result = compare(a, b);
    printf("%s\n", result == 0 ? "same" : result > 0 ? a : b);
    return 0;
}
`,
      idiom: 'Below 0, 0, above 0: `strcmp` answers in the same way, and `qsort` asks for it.',
    },
    'load-order': {
      starter: prog`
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
    printf("%s needs %d\n", m->name, m->count);    // your code here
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
      idiom: '`make` works in this way too: first everything a file needs, then the file, and nothing twice.',
    },
  },
}
export default pack
