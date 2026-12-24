import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  again: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// true if the whole text is a number, which is then in *n
bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

int main(void) {
    char words[100][20];
    int n = 0;
    while (n < 100 && scanf("%19s", words[n]) == 1) n++;

    bool answered = false;
    for (int i = 0; i < n && !answered; i++) {
        int tickets;
        if (to_int(words[i], &tickets)) {
            printf("%d tickets\n", tickets);
            answered = true;
        } else {
            printf("again\n");
        }
    }
    if (!answered) {
        printf("nobody answered\n");
    }
    return 0;
}
`,
  seat: prog`
#include <stdbool.h>
#include <stdio.h>

bool taken[6] = {false};    // taken[1] to taken[5]

// NULL if it went well, otherwise the reason
const char *book(int seat) {
    if (seat < 1 || seat > 5) {
        return "no such seat";
    }
    if (taken[seat]) {
        return "already taken";
    }
    taken[seat] = true;
    return NULL;
}

int main(void) {
    int seat;
    while (scanf("%d", &seat) == 1) {
        const char *reason = book(seat);
        if (reason != NULL) {
            printf("%s\n", reason);
        } else {
            printf("booked %d\n", seat);
        }
    }
    return 0;
}
`,
  clock: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// true if the whole text is a number, which is then in *n
bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

// the minutes since midnight, or -1 if the text is no time
int minutes(char *text) {
    char *colon = strchr(text, ':');
    if (colon == NULL) {
        return -1;
    }
    *colon = '\0';    // now text ends where the colon was
    int h, m;
    if (!to_int(text, &h) || !to_int(colon + 1, &m)) {
        return -1;
    }
    if (h < 0 || h > 23 || m < 0 || m > 59) {
        return -1;
    }
    return h * 60 + m;
}

int main(void) {
    char word[20];
    while (scanf("%19s", word) == 1) {
        int result = minutes(word);
        if (result == -1) {
            printf("no time\n");
        } else {
            printf("%d\n", result);
        }
    }
    return 0;
}
`,
  group: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// true if the whole text is a number, which is then in *n
bool to_int(const char *text, int *n) {
    char *end;
    *n = (int)strtol(text, &end, 10);
    return end != text && *end == '\0';
}

int main(void) {
    int box = 100;
    char line[200];
    while (fgets(line, sizeof line, stdin) != NULL) {
        // This part cuts the line into words.
        char *words[50];
        int n = 0;
        for (char *w = strtok(line, " \n"); w != NULL && n < 50; w = strtok(NULL, " \n")) words[n++] = w;

        int left = box;
        bool fine = true;
        for (int i = 0; i < n; i++) {
            int amount;
            if (!to_int(words[i], &amount) || amount > left) {
                fine = false;
                break;
            }
            left -= amount;
        }
        if (fine) {
            box = left;
            printf("%d\n", box);
        } else {
            printf("refused\n");
        }
    }
    return 0;
}
`,
}
export default solutions
