import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'clock-on': {
      starter: prog`
#include <stdio.h>

void move_on(int *hour, int *minute, int passed) {
    // your code here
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
      idiom: 'The `&` in the call is a warning sign for readers: this variable may change.',
    },
    'back-of-queue': {
      starter: prog`
#include <stdio.h>

void next_turn(int *queue, int n) {
    // your code here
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
      idiom: "An array handed to a function is the caller's own. Only its length has to travel with it.",
    },
    pour: {
      starter: prog`
#include <stdio.h>

void pour(int *from, int *to, int room) {
    // your code here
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
      idiom: 'Everything that goes out of one comes into the other: the sum of both never changes. Test for that.',
    },
    'in-place': {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int by_size(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

int in_place(int *row, int n) {
    // this sorts the caller's own row
    qsort(row, n, sizeof row[0], by_size);
    return 0; // your code here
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
      idiom: '`const int *row` promises not to change the row, and the compiler holds you to it.',
    },
  },
}
export default pack
