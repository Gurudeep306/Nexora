import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const END = '    return 0;\n}\n'
const read = prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    char place[41];
    if (!fgets(place, sizeof place, stdin)) return 1;
    place[strcspn(place, "\n")] = '\0';
    int bill, people;
    if (scanf("%d %d", &bill, &people) != 2) return 1;

    printf("%s: %d rupees for %d people\n", place, bill, people);
    return 0;
}
`
const share = swap(read, [END, String.raw`    printf("Each: %d, left over: %d\n", bill / people, bill % people);
` + END])
const tip = swap(share, ['bill, people;\n', 'bill, people, percent;\n'], ['%d %d", &bill, &people) != 2', '%d %d %d", &bill, &people, &percent) != 3'], [END, String.raw`
    double tip = bill * percent / 100.0;
    printf("With tip: %.2f\n", bill + tip);
` + END])
const tidy = swap(tip, [END, String.raw`    printf("Tip %10.2f\n", tip);
    printf("Each%10.2f\n", (bill + tip) / people);
` + END])

const solutions: PackSolutions = {
  read,
  share,
  tip,
  tidy,
  notes: prog`
#include <stdio.h>

int main(void) {
    int amount;
    if (scanf("%d", &amount) != 1) return 1;

    int n500 = amount / 500;
    amount %= 500;
    int n100 = amount / 100;
    amount %= 100;
    printf("%d %d %d %d\n", n500, n100, amount / 10, amount % 10);
    return 0;
}
`,
  secret: prog`
#include <stdio.h>

int main(void) {
    char letter;
    int k;
    if (scanf("%c %d", &letter, &k) != 2) return 1;

    int place = letter - 'A';
    place = (place + k) % 26;
    printf("%c\n", 'A' + place);
    return 0;
}
`,
}
export default solutions
