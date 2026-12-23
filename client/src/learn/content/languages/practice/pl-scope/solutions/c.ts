import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'last-empty': prog`
#include <stdio.h>

int main(void) {
    // This part reads customers.
    int customers[100];
    int n = 0;
    while (n < 100 && scanf("%d", &customers[n]) == 1) n++;

    int hour = 0;
    int last = 0;
    for (int i = 0; i < n; i++) {
        int count = customers[i];
        hour++;
        if (count == 0) {
            last = hour;
        }
    }
    printf("%d\n", last);
    return 0;
}
`,
  cinema: prog`
#include <stdio.h>

int inside = 0;

void enter(void) {
    inside++;
}

void leave(void) {
    inside--;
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
  'best-week': prog`
#include <stdio.h>

int main(void) {
    // This part reads weeks and km.
    int weeks;
    if (scanf("%d", &weeks) != 1) return 1;
    int km[100];
    int n = 0;
    while (n < 100 && scanf("%d", &km[n]) == 1) n++;

    int best = 0;
    int most = -1;
    for (int week = 0; week < weeks; week++) {
        int sum = 0;
        for (int day = 0; day < 4; day++) {
            sum += km[week * 4 + day];
        }
        if (sum > most) {
            most = sum;
            best = week + 1;
        }
    }
    printf("%d %d\n", best, most);
    return 0;
}
`,
  bell: prog`
#include <stdbool.h>
#include <stdio.h>

int last = -5;

bool ring(int now) {
    if (now - last < 5) {
        return false;
    }
    last = now;
    return true;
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
}
export default solutions
