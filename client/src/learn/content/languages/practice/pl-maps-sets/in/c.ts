import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    inside: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

// The place of name in names, or -1.
int find(char names[][20], int size, const char *name) {
    for (int i = 0; i < size; i++) {
        if (strcmp(names[i], name) == 0) return i;
    }
    return -1;
}

int main(void) {
    // C has no set. Here are two arrays instead: every name seen so far, and whether they are inside.
    char names[100][20];
    bool inside[100] = {false};
    int size = 0;

    // This part reads one name after the other.
    char name[20];
    while (scanf("%19s", name) == 1) {
        // your code here
    }

    int count = 0;
    for (int i = 0; i < size; i++) {
        if (inside[i]) count++;
    }
    printf("%d\n", count);
    return 0;
}
`,
      idiom: '`inside[i] = !inside[i]` turns "in" into "out" and back. No question is needed.',
    },
    socks: {
      starter: prog`
#include <stdio.h>
#include <string.h>

// The place of name in names, or -1.
int find(char names[][20], int size, const char *name) {
    for (int i = 0; i < size; i++) {
        if (strcmp(names[i], name) == 0) return i;
    }
    return -1;
}

int main(void) {
    // This part reads the socks. There are n of them.
    char socks[100][20];
    int n = 0;
    while (n < 100 && scanf("%19s", socks[n]) == 1) n++;

    int pairs = 0;    // your code here
    printf("%d\n", pairs);
    return 0;
}
`,
      idiom: 'Two arrays that belong together, `colours` and `count`, are the simplest map in C.',
    },
    letters: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads the names. There are n of them.
    char names[100][20];
    int n = 0;
    while (n < 100 && scanf("%19s", names[n]) == 1) n++;

    printf("%s\n", names[0]);    // your code here
    return 0;
}
`,
      idiom: "Without a map, C walks through the 26 letters and looks for each one. For short lists that's enough.",
    },
    tickets: {
      starter: prog`
#include <stdio.h>
#include <string.h>

// The place of name in names, or -1.
int find(char names[][20], int size, const char *name) {
    for (int i = 0; i < size; i++) {
        if (strcmp(names[i], name) == 0) return i;
    }
    return -1;
}

int main(void) {
    // This part reads the tickets: ticket i goes from from[i] to to[i]. There are n of them.
    char from[50][20], to[50][20];
    int n = 0;
    while (n < 50 && scanf("%19s %19s", from[n], to[n]) == 2) n++;

    printf("%s\n", from[0]);    // your code here
    return 0;
}
`,
      idiom: 'Two arrays and one `find` make a map that can be asked in both directions.',
    },
  },
}
export default pack
