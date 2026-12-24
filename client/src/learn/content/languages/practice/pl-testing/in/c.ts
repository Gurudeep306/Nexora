import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    'catch-them': {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int price(int version, int age) {
    if (version == 2) return age <= 12 || age >= 60 ? 10 : 20;
    if (version == 3) return age < 12 || age > 60 ? 10 : 20;
    if (version == 4) return age < 11 || age >= 60 ? 10 : 20;
    if (version == 5) return age < 12 || age >= 59 ? 10 : 20;
    return age < 12 || age >= 60 ? 10 : 20;
}

int main(void) {
    int version;
    if (scanf("%d", &version) != 1) return 1;

    // each test: an age, and the price it should be
    int tests[][2] = {
        {5, 10}, {30, 20}, {75, 10},
        // your tests here
    };
    int n = sizeof tests / sizeof tests[0];

    bool caught = false;
    for (int i = 0; i < n; i++) {
        if (price(version, tests[i][0]) != tests[i][1]) caught = true;
    }
    printf("%s\n", caught ? "caught" : "all tests pass");
    return 0;
}
`,
      idiom: 'A list like this is a table of tests. A new case costs one line, and no new code.',
    },
    close: {
      starter: prog`
#include <stdio.h>

int main(void) {
    double want, got;
    while (scanf("%lf %lf", &want, &got) == 2) {
        printf("%f %f\n", want, got);    // your code here
    }
    return 0;
}
`,
      idiom: '`fabs(want - got)` from `<math.h>` gives the distance. `abs` is for whole numbers and would cut it.',
    },
    'should-fail': {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// true if it went well; what each child gets is then in *each
bool share(int sweets, int children, int *each) {
    if (children == 0) return false;
    *each = sweets / children;
    return true;
}

int main(void) {
    int sweets, children;
    char want[20];
    while (scanf("%d %d %19s", &sweets, &children, want) == 3) {
        // your code here
        int each;
        if (share(sweets, children, &each)) {
            printf("%d, wanted %s\n", each, want);
        }
    }
    return 0;
}
`,
      idiom: '`atoi("error")` is 0, just like a real 0. That is why the word has to be asked for first.',
    },
    culprit: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

// This part plays the test. The culprit is secret: use only works().
static int secret, asked = 0;
bool works(int i) {
    asked++;
    return i < secret;
}

int main(void) {
    int n;
    if (scanf("%d %d", &n, &secret) != 2) return 1;

    int culprit = works(1) ? n : 1;    // your code here

    if (asked > 10) {
        printf("too many tests\n");
    } else {
        printf("%d\n", culprit);
    }
    return 0;
}
`,
      idiom: 'Git does this for you: `git bisect` takes you to the middle again and again, until one change is left.',
    },
  },
}
export default pack
