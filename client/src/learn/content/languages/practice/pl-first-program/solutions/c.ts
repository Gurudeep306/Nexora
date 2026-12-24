import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rangoli: prog`
#include <stdio.h>

int main(void) {
    printf("  *\n");
    printf(" ***\n");
    printf("*****\n");
    printf(" ***\n");
    printf("  *\n");
    return 0;
}
`,
  'one-line': prog`
#include <stdio.h>

int main(void) {
    printf("Pune");
    printf(" -> Mumbai");
    printf(" -> Goa\n");
    return 0;
}
`,
  'clean-up': prog`
#include <stdio.h>

int main(void) {
    // printf("test 123\n");
    printf("1. Mumbai\n");
    printf("2. Nashik\n");
    printf("3. Nagpur\n");
    return 0;
}
`,
  program: prog`
#include <stdio.h>

int main(void) {
    printf("if rain:\n");
    printf("\tprint(\"Take an umbrella\")\n");
    printf("print(\"Go\")\n");
    return 0;
}
`,
}
export default solutions
