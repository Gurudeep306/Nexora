import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the tasks solved in C. */
const solutions: PackSolutions = {
  result: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    if (marks >= 40) {
        printf("pass\n");
    } else {
        printf("needs %d more\n", 40 - marks);
    }
    return 0;
}
`,
  fare: prog`
#include <stdio.h>

int main(void) {
    int age;
    if (scanf("%d", &age) != 1) return 1;
    if (age < 5) {
        printf("0\n");
    } else if (age < 18) {
        printf("10\n");
    } else if (age < 60) {
        printf("20\n");
    } else {
        printf("10\n");
    }
    return 0;
}
`,
  days: prog`
#include <stdio.h>

int main(void) {
    int day;
    if (scanf("%d", &day) != 1) return 1;
    switch (day) {
    case 1:
    case 2:
    case 3:
    case 4:
    case 5:
        printf("weekday\n");
        break;
    case 6:
    case 7:
        printf("weekend\n");
        break;
    default:
        printf("no such day\n");
    }
    return 0;
}
`,
  bigger: prog`
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    int bigger = a > b ? a : b;
    printf("%d\n", bigger);
    return 0;
}
`,
  door: prog`
#include <stdio.h>

int main(void) {
    int ticket, age;
    if (scanf("%d %d", &ticket, &age) != 2) return 1;
    if (ticket == 1) {
        if (age >= 18) {
            printf("come in\n");
        } else {
            printf("too young\n");
        }
    } else {
        printf("buy a ticket\n");
    }
    return 0;
}
`,
}
export default solutions
