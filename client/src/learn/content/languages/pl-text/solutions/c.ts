import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
#include <stdio.h>

int main(void) {
    // This part reads d.
    char d;
    scanf("%c", &d);

    printf("%d\n", (d - '0') * 2);
    return 0;
}
`,
  room: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    int left = 20 - (int) strlen(s);
    printf("%s %d\n", s, left);
    return 0;
}
`,
  quoted: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads name.
    char name[100];
    fgets(name, sizeof name, stdin);
    name[strcspn(name, "\n")] = '\0';

    printf("\"C:\\%s\"\n", name);
    return 0;
}
`,
  report: prog`
#include <stdio.h>

int main(void) {
    // This part reads name, right and total.
    char name[50];
    int right, total;
    scanf("%49s %d %d", name, &right, &total);

    printf("%s scored %d of %d\n", name, right, total);
    return 0;
}
`,
  hat: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    s[0] = 'h';
    printf("%s\n", s);
    return 0;
}
`,
}
export default solutions
