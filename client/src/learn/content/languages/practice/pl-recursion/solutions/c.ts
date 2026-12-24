import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rounds: prog`
#include <stdio.h>

int rounds(int n) {
    if (n <= 1) {
        return 0;
    }
    return 1 + rounds((n + 1) / 2);
}

int main(void) {
    // This part reads n.
    int n;
    if (scanf("%d", &n) != 1) return 1;

    printf("%d\n", rounds(n));
    return 0;
}
`,
  brackets: prog`
#include <stdio.h>

void draw(int n) {
    if (n == 0) {
        return;
    }
    printf("(");
    draw(n - 1);
    printf(")");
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
  mirror: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

bool same(const char *word, int left, int right) {
    if (left >= right) {
        return true;
    }
    return word[left] == word[right] && same(word, left + 1, right - 1);
}

int main(void) {
    // This part reads word.
    char word[50];
    if (scanf("%49s", word) != 1) return 1;

    puts(same(word, 0, strlen(word) - 1) ? "yes" : "no");
    return 0;
}
`,
  'exact-change': prog`
#include <stdbool.h>
#include <stdio.h>

bool can_pay(const int *notes, int n, int i, int price) {
    if (price == 0) {
        return true;
    }
    if (i == n || price < 0) {
        return false;
    }
    return can_pay(notes, n, i + 1, price - notes[i]) || can_pay(notes, n, i + 1, price);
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
}
export default solutions
