import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'first-word': prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;
    s[strcspn(s, "\n")] = '\0';

    int i = 0;
    while (s[i] != '\0' && s[i] != ' ') i++;
    s[i] = '\0';
    printf("%s %zu\n", s, strlen(s));
    return 0;
}
`,
  label: prog`
#include <stdio.h>

int main(void) {
    char first[50], last[50], label[12];
    if (scanf("%49s %49s", first, last) != 2) return 1;

    int want = snprintf(label, sizeof label, "%s %s", first, last);
    printf("%s\n", label);
    if (want >= (int)sizeof label) printf("cut\n");
    return 0;
}
`,
  'first-name': prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char word[50], best[50];
    if (scanf("%49s", best) != 1) return 1;
    while (scanf("%49s", word) == 1) {
        if (strcmp(word, best) < 0) strcpy(best, word);
    }
    printf("%s\n", best);
    return 0;
}
`,
  title: prog`
#include <ctype.h>
#include <stdio.h>

int main(void) {
    char s[100];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;

    for (int i = 0; s[i] != '\0'; i++) {
        unsigned char c = s[i];
        if (i == 0 || s[i - 1] == ' ') s[i] = toupper(c);
        else s[i] = tolower(c);
    }
    printf("%s", s);
    return 0;
}
`,
  sum: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    char s[100];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;

    int total = 0;
    for (char *w = strtok(s, "+"); w != NULL; w = strtok(NULL, "+")) {
        total += atoi(w);
    }
    printf("%d\n", total);
    return 0;
}
`,
}
export default solutions
