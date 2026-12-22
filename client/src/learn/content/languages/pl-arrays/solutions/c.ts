import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  backwards: prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    for (int i = n - 1; i >= 0; i--) {
        printf("%d\n", xs[i]);
    }
    return 0;
}
`,
  lookup: prog`
#include <stdio.h>

int main(void) {
    int i;
    if (scanf("%d", &i) != 1) return 1;
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    if (i >= 0 && i < n) {
        printf("%d\n", xs[i]);
    } else {
        printf("none\n");
    }
    return 0;
}
`,
  undo: prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    int kept[100];
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (xs[i] != 0) {
            kept[k++] = xs[i];
        } else if (k > 0) {
            k--;
        }
    }
    for (int i = 0; i < k; i++) {
        printf("%d\n", kept[i]);
    }
    return 0;
}
`,
  room: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    int capacity = 4;
    while (capacity < n) {
        capacity *= 2;
    }
    printf("%d\n", capacity);
    return 0;
}
`,
}
export default solutions
