import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  pool: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads hour.
    int hour;
    if (scanf("%d", &hour) != 1) return 1;

    bool open = (hour >= 6 && hour < 10) || (hour >= 16 && hour < 20);
    puts(open ? "yes" : "no");
    return 0;
}
`,
  ride: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads height, age and parent.
    int height, age, parent;
    if (scanf("%d %d %d", &height, &age, &parent) != 3) return 1;

    bool may = (height >= 120 || parent == 1) && age >= 4;
    puts(may ? "yes" : "no");
    return 0;
}
`,
  sweets: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads sweets and children.
    int sweets, children;
    if (scanf("%d %d", &sweets, &children) != 2) return 1;

    bool fair = children > 0 && sweets % children == 0;
    puts(fair ? "yes" : "no");
    return 0;
}
`,
  meetings: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads start1, end1, start2 and end2.
    int start1, end1, start2, end2;
    if (scanf("%d %d %d %d", &start1, &end1, &start2, &end2) != 4) return 1;

    bool overlap = start1 < end2 && start2 < end1;
    puts(overlap ? "yes" : "no");
    return 0;
}
`,
}
export default solutions
