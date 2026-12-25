import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    station: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the line s.
    char s[200];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;
    s[strcspn(s, "\n")] = '\0';      // the line end goes

    printf("%s\n", s);    // your code here
    return 0;
}
`,
      idiom: '`printf("%.*s\\n", (int)(close - open - 1), open + 1)` prints the piece and leaves the text as it is.',
    },
    surname: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the line s.
    char s[200];
    if (fgets(s, sizeof s, stdin) == NULL) return 1;
    s[strcspn(s, "\n")] = '\0';      // the line end goes

    printf("%s\n", s);    // your code here
    return 0;
}
`,
      idiom: "`strtok` writes `'\\0'` into the text where it cuts, and so does this program. The line is used up afterwards.",
    },
    playlist: {
      starter: prog`
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    // This part reads the songs. There are n of them.
    char songs[100][20];
    int n = 0;
    while (n < 100 && scanf("%19s", songs[n]) == 1) n++;

    printf("%s\n", songs[0]);    // your code here
    return 0;
}
`,
      idiom: '`%02d` means: at least two digits, filled up with a 0.',
    },
    lakhs: {
      starter: prog`
#include <stdio.h>
#include <string.h>

int main(void) {
    // This part reads the number as a text.
    char digits[20];
    if (scanf("%19s", digits) != 1) return 1;

    printf("%s\n", digits);    // your code here
    return 0;
}
`,
      idiom: 'As a text the number can be as long as it likes. An `int` ends a little above 2 billion.',
    },
  },
}
export default pack
