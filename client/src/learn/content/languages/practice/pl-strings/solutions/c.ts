import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  station: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the line s.
    char s[200];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;
    s[strcspn(s, "\n")] = '\0';      // the line end goes

    char *open = strchr(s, '(');
    char *close = open == NULL ? NULL : strchr(open, ')');
    if (close == NULL) {
        printf("none\n");
    } else {
        *close = '\0';
        printf("%s\n", open + 1);
    }
    return 0;
}
`,
  surname: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the line s.
    char s[200];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;
    s[strcspn(s, "\n")] = '\0';      // the line end goes

    bool first = true;
    for (char *name = strtok(s, ","); name != NULL; name = strtok(NULL, ",")) {
        if (!first) {
            printf(", ");
        }
        first = false;
        char *space = strchr(name, ' ');
        if (space == NULL) {
            printf("%s", name);
        } else {
            *space = '\0';
            printf("%s %s", space + 1, name);
        }
    }
    printf("\n");
    return 0;
}
`,
  playlist: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    // This part reads the songs. There are n of them.
    char songs[100][20];
    int n = 0;
    while (n < 100 && scanf("%19s", songs[n]) == 1) n++;

    int total = 0;
    for (int i = 0; i < n; i++) {
        int minutes = atoi(songs[i]);
        int seconds = atoi(strchr(songs[i], ':') + 1);
        total += minutes * 60 + seconds;
    }
    printf("%d:%02d\n", total / 60, total % 60);
    return 0;
}
`,
  lakhs: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the number as a text.
    char digits[20];
    if (scanf("%19s", digits) != 1) return 1;

    int n = strlen(digits);
    for (int i = 0; i < n; i++) {
        int left = n - i;
        if (i > 0 && left >= 3 && left % 2 == 1) {
            printf(",");
        }
        printf("%c", digits[i]);
    }
    printf("\n");
    return 0;
}
`,
}
export default solutions
