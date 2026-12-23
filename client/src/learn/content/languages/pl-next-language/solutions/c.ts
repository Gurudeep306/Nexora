import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  share: prog`
#include <stdio.h>

int main(void) {
    int a, b, hour, shift;
    scanf("%d %d %d %d", &a, &b, &hour, &shift);
    printf("each %d\n", a / b);
    printf("exact %.1f\n", (double)a / b);
    printf("clock %d\n", ((hour + shift) % 24 + 24) % 24);
    return 0;
}
`,
  marks: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int smaller(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int marks[4];
    for (int i = 0; i < 4; i++) scanf("%d", &marks[i]);
    int ranked[4];
    memcpy(ranked, marks, sizeof marks);
    qsort(ranked, 4, sizeof ranked[0], smaller);
    printf("first %d\n", marks[0]);
    printf("middle %.1f\n", (ranked[1] + ranked[2]) / 2.0);
    printf("highest %d\n", ranked[3]);
    return 0;
}
`,
  words: prog`
#include <stdio.h>
#include <string.h>

int letters(const char *text) {
    int count = 0;
    for (int i = 0; text[i] != '\0'; i++) {
        if ((text[i] & 0xC0) != 0x80) count++; // a byte that starts a letter
    }
    return count;
}

int main(void) {
    char a[60], b[60];
    scanf("%59s %59s", a, b);
    printf("same %s\n", strcmp(a, b) == 0 ? "yes" : "no");
    printf("letters %d\n", letters(a));
    return 0;
}
`,
  stock: prog`
#include <stdio.h>
#include <string.h>

int find(char names[][20], int size, const char *name) {
    int i = 0;
    while (i < size && strcmp(names[i], name) != 0) i++;
    return i;
}

int main(void) {
    char names[100][20];
    int stock[100];
    int size = 0;
    char command[10], name[20];
    while (scanf("%9s %19s", command, name) == 2) {
        int at = find(names, size, name);
        if (strcmp(command, "put") == 0) {
            if (at == size) strcpy(names[size++], name);
            scanf("%d", &stock[at]);
        } else if (at < size) {
            printf("%d\n", stock[at]);
        } else {
            printf("none\n");
        }
    }
    return 0;
}
`,
}
export default solutions
