import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'digits-back': prog`
#include <stdio.h>

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    printf("%d\n", n % 10);
    n = n / 10;
    while (n > 0) {
        printf("%d\n", n % 10);
        n = n / 10;
    }
    return 0;
}
`,
  rain: prog`
#include <stdio.h>

int main(void) {
    // This part reads rain.
    int rain[100];
    int n = 0;
    while (n < 100 && scanf("%d", &rain[n]) == 1) n++;

    int total = 0;
    int wet = 0;
    for (int i = 0; i < n; i++) {
        int mm = rain[i];
        total += mm;
        if (mm > 0) {
            wet++;
        }
    }
    printf("%d %d\n", total, wet);
    return 0;
}
`,
  over: prog`
#include <stdio.h>

int main(void) {
    // This part reads balls.
    int balls[100];
    int n = 0;
    while (n < 100 && scanf("%d", &balls[n]) == 1) n++;

    int runs = 0;
    int wickets = 0;
    for (int i = 0; i < n; i++) {
        int ball = balls[i];
        if (ball == -1) {
            wickets++;
        } else {
            runs += ball;
        }
    }
    printf("%d/%d\n", runs, wickets);
    return 0;
}
`,
  'runner-up': prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads scores.
    int scores[100];
    int n = 0;
    while (n < 100 && scanf("%d", &scores[n]) == 1) n++;

    int highest = scores[0];
    for (int i = 0; i < n; i++) {
        int score = scores[i];
        if (score > highest) {
            highest = score;
        }
    }
    int second = 0;
    bool found = false;
    for (int i = 0; i < n; i++) {
        int score = scores[i];
        if (score < highest && (!found || score > second)) {
            second = score;
            found = true;
        }
    }
    if (found) {
        printf("%d\n", second);
    } else {
        printf("none\n");
    }
    return 0;
}
`,
}
export default solutions
