import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/c'

const slips: PackSlips = {
  rangoli: {
    flat: prog`
#include <stdio.h>

int main(void) {
    printf("*\n");
    printf("***\n");
    printf("*****\n");
    printf("***\n");
    printf("*\n");
    return 0;
}
`,
    half: prog`
#include <stdio.h>

int main(void) {
    printf("  *\n");
    printf(" ***\n");
    printf("*****\n");
    return 0;
}
`,
  },
  'one-line': {
    one: swap(s['one-line'], ['" -> Mumbai"', '" -> Mumbai\\n"']),
    glued: swap(s['one-line'], ['" -> Mumbai"', '"->Mumbai"'], ['" -> Goa\\n"', '"->Goa\\n"']),
  },
  'clean-up': {
    test: swap(s['clean-up'], ['// printf', 'printf']),
    order: prog`
#include <stdio.h>

int main(void) {
    printf("3. Nagpur\n");
    // printf("test 123\n");
    printf("1. Mumbai\n");
    printf("2. Nashik\n");
    return 0;
}
`,
  },
  program: {
    bare: swap(s.program, ['\\"Take an umbrella\\"', 'Take an umbrella'], ['\\"Go\\"', 'Go']),
    spaces: swap(s.program, ['"\\tprint', '"    print']),
  },
}
export default slips
