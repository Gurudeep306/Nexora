import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  inside: prog`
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
        int i = find(names, size, name);
        if (i == -1) {
            i = size;
            size++;
            strcpy(names[i], name);
        }
        inside[i] = !inside[i];
    }

    int count = 0;
    for (int i = 0; i < size; i++) {
        if (inside[i]) count++;
    }
    printf("%d\n", count);
    return 0;
}
`,
  socks: prog`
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

    char colours[100][20];
    int count[100] = {0};
    int size = 0;
    for (int i = 0; i < n; i++) {
        int at = find(colours, size, socks[i]);
        if (at == -1) {
            at = size;
            size++;
            strcpy(colours[at], socks[i]);
        }
        count[at]++;
    }
    int pairs = 0;
    for (int i = 0; i < size; i++) {
        pairs += count[i] / 2;
    }
    printf("%d\n", pairs);
    return 0;
}
`,
  letters: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads the names. There are n of them.
    char names[100][20];
    int n = 0;
    while (n < 100 && scanf("%19s", names[n]) == 1) n++;

    for (char letter = 'a'; letter <= 'z'; letter++) {
        bool found = false;
        for (int i = 0; i < n; i++) {
            if (names[i][0] == letter) {
                if (!found) {
                    printf("%c", letter);
                }
                found = true;
                printf(" %s", names[i]);
            }
        }
        if (found) {
            printf("\n");
        }
    }
    return 0;
}
`,
  tickets: prog`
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

    int at = 0;
    while (find(to, n, from[at]) != -1) {
        at++;
    }
    printf("%s\n", from[at]);
    while (at != -1) {
        printf("%s\n", to[at]);
        at = find(from, n, to[at]);
    }
    return 0;
}
`,
}
export default solutions
