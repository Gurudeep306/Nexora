import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'on-top': prog`
#include <stdio.h>

int main(void) {
    // This part reads the new message, and puts the rest into news.txt.
    char fresh[100];
    if (fgets(fresh, sizeof fresh, stdin) == NULL) return 1;
    FILE *f = fopen("news.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    char old[50][100];
    int n = 0;
    f = fopen("news.txt", "r");
    while (n < 50 && fgets(old[n], sizeof old[n], f)) n++;
    fclose(f);

    f = fopen("news.txt", "w");
    fprintf(f, "%s", fresh);
    for (int i = 0; i < n; i++) {
        fprintf(f, "%s", old[i]);
    }
    fclose(f);

    // This part prints the file, with line numbers.
    char line[100];
    f = fopen("news.txt", "r");
    for (int i = 1; fgets(line, sizeof line, f); i++) printf("%d %s", i, line);
    fclose(f);
    return 0;
}
`,
  settings: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the name, and puts the rest into settings.txt.
    char name[50];
    if (scanf("%49s ", name) != 1) return 1;
    FILE *f = fopen("settings.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    char value[100] = "not set";
    strcat(name, "=");
    char line[100];
    f = fopen("settings.txt", "r");
    while (fgets(line, sizeof line, f)) {
        line[strcspn(line, "\n")] = '\0';
        if (strncmp(line, name, strlen(name)) == 0) {
            strcpy(value, line + strlen(name));
        }
    }
    fclose(f);
    printf("%s\n", value);
    return 0;
}
`,
  unpaid: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

// This part puts the words of one input line into a file, one on each line.
void save(const char *path) {
    FILE *f = fopen(path, "w");
    for (int ch = getchar(); ch != EOF && ch != '\n'; ch = getchar()) fputc(ch == ' ' ? '\n' : ch, f);
    fputc('\n', f);
    fclose(f);
}

int main(void) {
    save("class.txt");
    save("paid.txt");

    char paid[50][20];
    int n = 0;
    FILE *f = fopen("paid.txt", "r");
    while (n < 50 && fscanf(f, "%19s", paid[n]) == 1) n++;
    fclose(f);

    int missing = 0;
    char name[20];
    f = fopen("class.txt", "r");
    while (fscanf(f, "%19s", name) == 1) {
        bool found = false;
        for (int i = 0; i < n; i++) {
            if (strcmp(paid[i], name) == 0) found = true;
        }
        if (!found) {
            printf("%s\n", name);
            missing++;
        }
    }
    fclose(f);
    if (missing == 0) {
        printf("all paid\n");
    }
    return 0;
}
`,
  chat: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part puts the input into chat.txt.
    FILE *f = fopen("chat.txt", "w");
    for (int ch = getchar(); ch != EOF; ch = getchar()) fputc(ch, f);
    fclose(f);

    char best[50] = "nobody";
    int most = 0;
    char line[200], name[50] = "";
    int count = 0;
    f = fopen("chat.txt", "r");
    while (fgets(line, sizeof line, f)) {
        char *colon = strstr(line, ": ");
        if (colon != NULL) {
            *colon = '\0';    // the line now ends after the name
            strcpy(name, line);
            count = 0;
        }
        count++;
        if (count > most) {
            most = count;
            strcpy(best, name);
        }
    }
    fclose(f);
    printf("%s %d\n", best, most);
    return 0;
}
`,
}
export default solutions
