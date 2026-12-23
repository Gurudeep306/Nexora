import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const again = prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    int secret;
    if (scanf("%d", &secret) != 1) return 1;

    bool found = false;
    while (!found) {
        int guess;
        if (scanf("%d", &guess) != 1) return 1;
        if (guess > secret) {
            printf("%d: too high\n", guess);
        } else if (guess < secret) {
            printf("%d: too low\n", guess);
        } else {
            printf("%d: correct\n", guess);
            found = true;
        }
    }
    return 0;
}
`
const seven = swap(
  again,
  ['bool found = false;\n', 'int used = 0;\n    bool found = false;\n'],
  ['while (!found)', 'while (!found && used < 7)'],
  ['&guess) != 1) return 1;\n', '&guess) != 1) return 1;\n        used++;\n'],
  ['    return 0;\n', String.raw`
    if (found) {
        printf("You got it in %d %s!\n", used, used == 1 ? "try" : "tries");
    } else {
        printf("Out of tries. It was %d.\n", secret);
    }
    return 0;
`],
)

const solutions: PackSolutions = {
  answer: prog`
#include <stdio.h>

int main(void) {
    int secret, guess;
    if (scanf("%d %d", &secret, &guess) != 2) return 1;

    if (guess > secret) {
        printf("%d: too high\n", guess);
    } else if (guess < secret) {
        printf("%d: too low\n", guess);
    } else {
        printf("%d: correct\n", guess);
    }
    return 0;
}
`,
  again,
  seven,
  close: swap(
    seven,
    ['#include <stdio.h>\n', '#include <stdio.h>\n#include <stdlib.h>\n'],
    [String.raw`too high\n`, 'too high '],
    [String.raw`too low\n`, 'too low '],
    [String.raw`correct\n`, 'correct'],
    ['found = true;\n        }\n', String.raw`found = true;
        }

        int away = abs(guess - secret);
        for (int i = 0; i < away && i < 20; i++) {
            printf("*");
        }
        printf("\n");
`],
  ),
  parking: prog`
#include <stdio.h>

int main(void) {
    int cars;
    if (scanf("%d", &cars) != 1) return 1;

    int total = 0;
    for (int i = 0; i < cars; i++) {
        int hours;
        if (scanf("%d", &hours) != 1) return 1;
        int price = 30;
        if (hours > 2) price += (hours - 2) * 10;
        if (price > 100) price = 100;
        total += price;
    }
    printf("%d\n", total);
    return 0;
}
`,
  board: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;

    for (int row = 0; row < n; row++) {
        for (int col = 0; col < n; col++) {
            if ((row + col) % 2 == 0) {
                printf("#");
            } else {
                printf(".");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
}
export default solutions
