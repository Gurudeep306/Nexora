import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/c'

const slips: PackSlips = {
  twice: {
    code: prog`
#include <stdio.h>

int main(void) {
    // This part reads d.
    char d;
    scanf("%c", &d);

    printf("%d\n", 2 * d);
    return 0;
}
`,
    once: prog`
#include <stdio.h>

int main(void) {
    // This part reads d.
    char d;
    scanf("%c", &d);

    printf("%d\n", d - '0');
    return 0;
}
`,
  },
  room: {
    used: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    int left = (int) strlen(s);
    printf("%s %d\n", s, left);
    return 0;
}
`,
    below: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    int left = (int) strlen(s) - 20;
    printf("%s %d\n", s, left);
    return 0;
}
`,
  },
  quoted: {
    bare: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads name.
    char name[100];
    fgets(name, sizeof name, stdin);
    name[strcspn(name, "\n")] = '\0';

    printf("C:\\%s\n", name);
    return 0;
}
`,
    joined: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads name.
    char name[100];
    fgets(name, sizeof name, stdin);
    name[strcspn(name, "\n")] = '\0';

    printf("\"C:%s\"\n", name);
    return 0;
}
`,
    slash: swap(solutions.quoted, ['C:\\\\', 'C:/']),
    two: swap(solutions.quoted, ['C:\\\\', 'C:\\\\\\\\']),
  },
  report: {
    glued: prog`
#include <stdio.h>

int main(void) {
    // This part reads name, right and total.
    char name[50];
    int right, total;
    scanf("%49s %d %d", name, &right, &total);

    printf("%sscored%dof%d\n", name, right, total);
    return 0;
}
`,
    swapped: prog`
#include <stdio.h>

int main(void) {
    // This part reads name, right and total.
    char name[50];
    int right, total;
    scanf("%49s %d %d", name, &right, &total);

    printf("%s scored %d of %d\n", name, total, right);
    return 0;
}
`,
  },
  hat: {
    kept: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    printf("h%s\n", s);
    return 0;
}
`,
    second: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads s.
    char s[100];
    fgets(s, sizeof s, stdin);
    s[strcspn(s, "\n")] = '\0';

    s[1] = 'h';
    printf("%s\n", s);
    return 0;
}
`,
  },
}
export default slips
