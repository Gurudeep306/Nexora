import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
#include <stdio.h>

int main(void) {
    char d = '7';
    printf("%d\n", (d - '0') * 2);
    return 0;
}
`,
  room: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    const char *s = "नमस्ते";
    int left = 20 - (int) strlen(s);
    printf("%s %d\n", s, left);
    return 0;
}
`,
  quoted: prog`
#include <stdio.h>

int main(void) {
    printf("%s\n", "\"C:\\temp\"");
    return 0;
}
`,
  report: prog`
#include <stdio.h>

int main(void) {
    const char *name = "Asha";
    int right = 37;
    int total = 40;
    printf("%s scored %d of %d\n", name, right, total);
    return 0;
}
`,
  cut: prog`
#include <stdio.h>

int main(void) {
    char s[] = "cat";
    s[1] = 'u';
    printf("%s\n", s);
    return 0;
}
`,
}
export default solutions
