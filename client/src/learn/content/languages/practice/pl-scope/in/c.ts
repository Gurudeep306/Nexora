import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'last-empty': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads customers.
    int customers[100];
    int n = 0;
    while (n < 100 && scanf("%d", &customers[n]) == 1) n++;

    // your code here
    return 0;
}
`,
      idiom: 'Make a name just outside the loop that needs it, and not one block further out.',
    },
    cinema: {
      starter: prog`
#include <stdio.h>

int inside = 0;

void enter(void) {
    // your code here
}

void leave(void) {
    // your code here
}

int main(void) {
    // This part reads moves.
    int moves[100];
    int n = 0;
    while (n < 100 && scanf("%d", &moves[n]) == 1) n++;

    for (int i = 0; i < n; i++) {
        int move = moves[i];
        if (move == 1) {
            enter();
        } else {
            leave();
        }
    }
    printf("%d\n", inside);
    return 0;
}
`,
      idiom: '`static int inside` keeps the counter private to this file.',
    },
    'best-week': {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads weeks and km.
    int weeks;
    if (scanf("%d", &weeks) != 1) return 1;
    int km[100];
    int n = 0;
    while (n < 100 && scanf("%d", &km[n]) == 1) n++;

    // your code here
    return 0;
}
`,
      idiom: "Make each name in the smallest block that needs it. Then `sum` can't carry anything over.",
    },
    bell: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

bool ring(int now) {
    return now >= 0;   // your code here
}

int main(void) {
    // This part reads presses.
    int presses[100];
    int n = 0;
    while (n < 100 && scanf("%d", &presses[n]) == 1) n++;

    int rings = 0;
    for (int i = 0; i < n; i++) {
        int now = presses[i];
        if (ring(now)) {
            rings++;
        }
    }
    printf("%d\n", rings);
    return 0;
}
`,
      idiom: '`static int last = -5;` inside the function keeps it alive, and nobody else can touch it.',
    },
  },
}
export default pack
