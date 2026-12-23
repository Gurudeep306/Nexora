import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    rounds: {
      starter: prog`
#include <stdio.h>

int rounds(int n) {
    return n;   // your code here
}

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    printf("%d\n", rounds(n));
    return 0;
}
`,
      idiom: '`(n + 1) / 2` is how whole division rounds up. You will use it for pages, buses and boxes.',
    },
    brackets: {
      starter: prog`
#include <stdio.h>

void draw(int n) {
    // your code here
}

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    draw(n);
    printf("\n");
    return 0;
}
`,
      idiom: 'What stands before the call happens on the way in, what stands after it on the way out.',
    },
    mirror: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

bool same(const char *word, int left, int right) {
    return left == right; // your code here
}

int main(void) {
    // This part reads word.
    char word[50];
    if (scanf("%49s", word) != 1) return 1;

    puts(same(word, 0, strlen(word) - 1) ? "yes" : "no");
    return 0;
}
`,
      idiom: 'Two positions that walk towards each other: no letter is ever copied.',
    },
    'exact-change': {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

bool can_pay(const int *notes, int n, int i, int price) {
    return i == n || price == 0;   // your code here
}

int main(void) {
    // This part reads price and notes.
    int price;
    if (scanf("%d", &price) != 1) return 1;
    int notes[100];
    int n = 0;
    while (n < 100 && scanf("%d", &notes[n]) == 1) n++;

    bool paid = can_pay(notes, n, 0, price);
    puts(paid ? "yes" : "no");
    return 0;
}
`,
      idiom: 'This is the subset sum problem. Every further note can double the number of choices.',
    },
  },
}
export default pack
