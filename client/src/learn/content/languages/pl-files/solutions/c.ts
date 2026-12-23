import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  save: prog`
#include <stdio.h>

int main(void) {
    int count;
    char word[100];
    if (scanf("%d", &count) != 1) return 1;

    FILE *f = fopen("list.txt", "w");
    for (int i = 0; i < count; i++) {
        if (scanf("%99s", word) != 1) return 1;
        fprintf(f, "%s\n", word);
    }
    fclose(f);

    int number = 0;
    f = fopen("list.txt", "r");
    while (fgets(word, sizeof word, f)) {
        number++;
        word[sizeof word - 1] = '\0';
        for (char *p = word; *p; p++) if (*p == '\n') *p = '\0';
        printf("%d %s\n", number, word);
    }
    fclose(f);
    return 0;
}
`,
  total: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    FILE *f = fopen("prices.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    int items = 0, total = 0;
    char line[100];
    f = fopen("prices.txt", "r");
    while (fgets(line, sizeof line, f)) {
        int price;
        if (strcmp(line, "\n") == 0) continue;
        if (sscanf(line, "%*s %d", &price) != 1) return 1;
        items++;
        total += price;
    }
    fclose(f);
    printf("%d %d\n", items, total);
    return 0;
}
`,
  sum: prog`
#include <stdbool.h>
#include <stdio.h>

void close_file(FILE *f) {
    fclose(f);
    puts("closed");
}

bool total_of(FILE *f, int *total) {
    char line[100];
    *total = 0;
    while (fgets(line, sizeof line, f)) {
        int n;
        if (sscanf(line, "%d", &n) != 1) return false;
        *total += n;
    }
    return true;
}

int main(void) {
    FILE *f = fopen("marks.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    int total;
    f = fopen("marks.txt", "r");
    if (total_of(f, &total)) printf("%d\n", total);
    else puts("bad line");
    close_file(f);
    return 0;
}
`,
  best: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char old[20];               // "none", or what best.txt holds
    int score;
    if (scanf("%19s %d", old, &score) != 2) return 1;
    FILE *f;
    if (strcmp(old, "none") == 0) {
        remove("best.txt");
    } else {
        f = fopen("best.txt", "w");
        fprintf(f, "%s\n", old);
        fclose(f);
    }

    int best = 0;
    f = fopen("best.txt", "r");
    if (f != NULL) {
        if (fscanf(f, "%d", &best) != 1) best = 0;
        fclose(f);
    }
    if (score > best) {
        f = fopen("best.txt", "w");
        fprintf(f, "%d\n", score);
        fclose(f);
    }

    f = fopen("best.txt", "r");
    if (f == NULL) {
        puts("no file");
        return 0;
    }
    for (int ch = fgetc(f); ch != EOF; ch = fgetc(f)) putchar(ch);
    fclose(f);
    return 0;
}
`,
}
export default solutions
