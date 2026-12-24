import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  initials: prog`
#include <stdio.h>

int main(void) {
    // This part reads first and last.
    char first[50], last[50];
    if (scanf("%49s %49s", first, last) != 2) return 1;

    printf("%c. %c.\n", first[0], last[0]);
    return 0;
}
`,
  seat: prog`
#include <stdio.h>

int main(void) {
    // This part reads row and seat.
    int row, seat;
    if (scanf("%d %d", &row, &seat) != 2) return 1;

    printf("%c%d\n", 'A' + row - 1, seat);
    return 0;
}
`,
  'check-digit': prog`
#include <stdio.h>

int main(void) {
    // This part reads code.
    char code[50];
    if (scanf("%49s", code) != 1) return 1;

    int sum = (code[0] - '0') + (code[1] - '0') + (code[2] - '0');
    printf("%d\n", sum % 10);
    return 0;
}
`,
  hidden: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads code.
    char code[50];
    if (scanf("%49s", code) != 1) return 1;

    int n = strlen(code);
    printf("%c%c***%c%c\n", code[0], code[1], code[n - 2], code[n - 1]);
    return 0;
}
`,
}
export default solutions
