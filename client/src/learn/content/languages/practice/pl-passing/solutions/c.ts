import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'clock-on': prog`
#include <stdio.h>

void move_on(int *hour, int *minute, int passed) {
    *minute += passed;
    if (*minute >= 60) {
        *minute -= 60;
        *hour = (*hour + 1) % 24;
    }
}

int main(void) {
    // This part reads hour, minute and passed.
    int hour, minute, passed;
    if (scanf("%d %d %d", &hour, &minute, &passed) != 3) return 1;

    move_on(&hour, &minute, passed);
    printf("%d %d\n", hour, minute);
    return 0;
}
`,
  'back-of-queue': prog`
#include <stdio.h>

void next_turn(int *queue, int n) {
    int first = queue[0];
    for (int i = 1; i < n; i++) {
        queue[i - 1] = queue[i];
    }
    int last = n - 1;
    queue[last] = first;
}

int main(void) {
    // This part reads queue.
    int queue[100];
    int n = 0;
    while (n < 100 && scanf("%d", &queue[n]) == 1) n++;

    next_turn(queue, n);
    for (int i = 0; i < n; i++) printf("%d ", queue[i]);
    printf("\n");
    return 0;
}
`,
  pour: prog`
#include <stdio.h>

void pour(int *from, int *to, int room) {
    int amount = room - *to;
    if (*from < amount) {
        amount = *from;
    }
    *from -= amount;
    *to += amount;
}

int main(void) {
    // This part reads first, second and room.
    int first, second, room;
    if (scanf("%d %d %d", &first, &second, &room) != 3) return 1;

    pour(&first, &second, room);
    printf("%d %d\n", first, second);
    return 0;
}
`,
  'in-place': prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int by_size(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int in_place(const int *row, int n) {
    int own[100];
    memcpy(own, row, n * sizeof own[0]);
    qsort(own, n, sizeof own[0], by_size);
    int count = 0;
    for (int i = 0; i < n; i++) {
        if (own[i] == row[i]) {
            count++;
        }
    }
    return count;
}

int main(void) {
    // This part reads row.
    int row[100];
    int n = 0;
    while (n < 100 && scanf("%d", &row[n]) == 1) n++;

    printf("%d\n", in_place(row, n));
    for (int i = 0; i < n; i++) printf("%d ", row[i]);
    printf("\n");
    return 0;
}
`,
}
export default solutions
