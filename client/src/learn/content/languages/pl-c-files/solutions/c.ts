import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  save: prog`
#include <stdio.h>

void save(const char *name, char words[][20], int n) {
    FILE *f = fopen(name, "w");
    if (f == NULL) return;
    for (int i = 0; i < n; i++) {
        fprintf(f, "%s\n", words[i]);
    }
    fclose(f);
}

int main(void) {
    char words[50][20], line[50];
    int n = 0, count = 0;
    while (n < 50 && scanf("%19s", words[n]) == 1) n++;
    save("list.txt", words, n);

    FILE *f = fopen("list.txt", "r");
    if (f == NULL) return 1;
    while (fgets(line, sizeof line, f) != NULL) {
        printf("%s", line);
        count++;
    }
    printf("%d lines\n", count);
    return 0;
}
`,
  'count-lines': prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[8];
    int lines = 0;
    bool open = false;    // a line has begun and not ended

    while (fgets(s, sizeof s, stdin) != NULL) {
        open = strchr(s, '\n') == NULL;
        if (!open) lines++;
    }
    if (open) lines++;
    printf("%d\n", lines);
    return 0;
}
`,
  'until-bad': prog`
#include <stdio.h>

int main(void) {
    int x = 0, count = 0, sum = 0;
    while (scanf("%d", &x) == 1) {
        count++;
        sum += x;
    }
    printf("%d %d\n", count, sum);
    return 0;
}
`,
  at: prog`
#include <stdio.h>

int at(FILE *f, int k) {
    int x = 0;
    fseek(f, k * (long)sizeof x, SEEK_SET);
    if (fread(&x, sizeof x, 1, f) != 1) return -1;
    return x;
}

int main(void) {
    FILE *f = fopen("n.bin", "w+b");
    int n, x, k;
    if (f == NULL || scanf("%d", &n) != 1) return 1;
    for (int i = 0; i < n && scanf("%d", &x) == 1; i++) {
        fwrite(&x, sizeof x, 1, f);
    }
    if (scanf("%d", &k) != 1) return 1;
    printf("%d\n", at(f, k));
    fclose(f);
    return 0;
}
`,
  load: prog`
#include <errno.h>
#include <stdio.h>
#include <string.h>

void load(const char *name) {
    FILE *f = fopen(name, "r");
    if (f == NULL) {
        printf("%s: %s\n", name, strerror(errno));
        return;
    }
    int x = 0;
    if (fscanf(f, "%d", &x) == 1) printf("%d\n", x);
    else printf("%s: no number\n", name);
    fclose(f);
}

void make(const char *name, const char *text) {
    FILE *f = fopen(name, "w");
    if (f == NULL) return;
    fputs(text, f);
    fclose(f);
}

int main(void) {
    char name[50];
    make("marks.txt", "70\n");
    make("empty.txt", "");
    if (scanf("%49s", name) == 1) load(name);
    return 0;
}
`,
}
export default solutions
