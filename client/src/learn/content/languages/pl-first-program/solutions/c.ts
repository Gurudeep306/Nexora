import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'two-lines': prog`
#include <stdio.h>

int main(void) {
    printf("I can code\n");
    printf("This is my first program\n");
    return 0;
}
`,
  board: prog`
#include <stdio.h>

int main(void) {
    printf("Train 12951\n");
    printf("Mumbai to Delhi\n");
    printf("Platform 3\n");
    return 0;
}
`,
  'marks-table': prog`
#include <stdio.h>

int main(void) {
    printf("Name\tMarks\n");
    printf("Asha\t92\n");
    printf("Result: \"pass\"\n");
    return 0;
}
`,
  quiet: prog`
#include <stdio.h>

int main(void) {
    printf("Marks saved\n");
    // printf("debug: step 2\n");
    printf("Goodbye\n");
    return 0;
}
`,
  'fix-change': prog`
#include <stdio.h>

int main(void) {
    // This part reads paid, first and second.
    int paid, first, second;
    scanf("%d %d %d", &paid, &first, &second);

    printf("Change: %d\n", paid - (first + second));
    return 0;
}
`,
}
export default solutions
