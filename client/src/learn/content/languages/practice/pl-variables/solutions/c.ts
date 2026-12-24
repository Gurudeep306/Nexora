import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  bus: prog`
#include <stdio.h>

int main(void) {
    // This part reads people, off and on.
    int people, off, on;
    if (scanf("%d %d %d", &people, &off, &on) != 3) return 1;

    people = people - off;
    printf("%d\n", people);
    people = people + on;
    printf("%d\n", people);
    return 0;
}
`,
  delivery: prog`
#include <stdio.h>

int main(void) {
    // This part reads price.
    int price;
    if (scanf("%d", &price) != 1) return 1;

    const int DELIVERY = 40;
    int one = price + DELIVERY;
    printf("%d\n", one);
    printf("%d\n", one + one);
    return 0;
}
`,
  six: prog`
#include <stdio.h>

int main(void) {
    // This part reads runs and wickets.
    int runs, wickets;
    if (scanf("%d %d", &runs, &wickets) != 2) return 1;

    printf("Before:\t%d/%d\n", runs, wickets);
    runs = runs + 6;
    printf("After:\t%d/%d\n", runs, wickets);
    return 0;
}
`,
  'last-two': prog`
#include <stdio.h>

int main(void) {
    // This part reads a and b.
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;

    int sum = a + b;
    printf("%d\n", sum);
    a = b;
    b = sum;
    sum = a + b;
    printf("%d\n", sum);
    a = b;
    b = sum;
    sum = a + b;
    printf("%d\n", sum);
    return 0;
}
`,
}
export default solutions
