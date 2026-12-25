import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    again: {
      starter: prog`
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

    // your code here
    int tickets;
    if (n > 0 && to_int(words[0], &tickets)) {
        printf("%d\n", tickets);
    }
    return 0;
}
`,
      idiom: 'In C a call says with its return value whether it worked. The number comes back through the pointer.',
    },
    seat: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

bool taken[6] = {false};    // taken[1] to taken[5]

// NULL if it went well, otherwise the reason
const char *book(int seat) {
    if (seat > 5) {
        return "no such seat";
    }
    return NULL;    // your code here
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
      idiom: 'C would let you look at `taken[-1]`, which is not yours. So check the number first.',
    },
    clock: {
      starter: prog`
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
    int h;
    return to_int(text, &h) ? h : -1;    // your code here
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
      idiom: '`sscanf(text, "%d:%d", &h, &m) == 2` is short, but it takes `7:5x` for five past seven.',
    },
    group: {
      starter: prog`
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

        // your code here
        int amount;
        if (n > 0 && to_int(words[0], &amount)) {
            box -= amount;
            printf("%d\n", box);
        }
    }
    return 0;
}
`,
      idiom: 'Work on a copy, then replace: databases do the same, and call it a transaction.',
    },
  },
}
export default pack
