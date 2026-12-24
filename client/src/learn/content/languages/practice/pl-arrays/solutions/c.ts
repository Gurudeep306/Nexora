import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  hills: prog`
#include <stdio.h>

int main(void) {
    // This part reads road. Its length is n.
    int road[100];
    int n = 0;
    while (n < 100 && scanf("%d", &road[n]) == 1) n++;

    int hills = 0;
    for (int i = 1; i < n - 1; i++) {
        if (road[i] > road[i - 1] && road[i] > road[i + 1]) {
            hills++;
        }
    }
    printf("%d\n", hills);
    return 0;
}
`,
  'slot-in': prog`
#include <stdio.h>

int main(void) {
    // This part reads child and line. Its length is n, and there is room for 101.
    int child, line[101];
    int n = 0;
    if (scanf("%d", &child) != 1) return 1;
    while (n < 100 && scanf("%d", &line[n]) == 1) n++;

    int at = 0;
    while (at < n && line[at] <= child) {
        at++;
    }
    for (int i = n; i > at; i--) {
        line[i] = line[i - 1];
    }
    line[at] = child;
    n++;
    for (int i = 0; i < n; i++) printf("%d ", line[i]);
    printf("\n");
    return 0;
}
`,
  counter: prog`
#include <stdio.h>

int main(void) {
    // This part reads digits. There are n of them, and there is room for one more.
    int digits[101];
    int n = 0;
    while (n < 100 && scanf("%d", &digits[n]) == 1) n++;

    int i = n - 1;
    while (i >= 0 && digits[i] == 9) {
        digits[i] = 0;
        i--;
    }
    if (i >= 0) {
        digits[i]++;
    } else {
        // All were 9, so now all are 0: a 1 in front, and one more 0 at the end.
        digits[0] = 1;
        digits[n] = 0;
        n++;
    }
    for (int k = 0; k < n; k++) printf("%d ", digits[k]);
    printf("\n");
    return 0;
}
`,
  'fair-cut': prog`
#include <stdio.h>

int main(void) {
    // This part reads pieces. There are n of them.
    int pieces[100];
    int n = 0;
    while (n < 100 && scanf("%d", &pieces[n]) == 1) n++;

    int total = 0;
    for (int i = 0; i < n; i++) {
        total += pieces[i];
    }
    int left = 0, cut = 0;
    for (int i = 0; i < n && cut == 0; i++) {
        left += pieces[i];
        if (left == total - left) {
            cut = i + 1;
        }
    }
    if (cut > 0) printf("%d\n", cut);
    else printf("none\n");
    return 0;
}
`,
}
export default solutions
