import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the wrong programs each task has a reply for, in C. Only the checker reads them. */
const slips: PackSlips = {
  result: {
    edge: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    if (marks > 40) {
        printf("pass\n");
    } else {
        printf("needs %d more\n", 40 - marks);
    }
    return 0;
}
`,
    minus: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    if (marks >= 40) {
        printf("pass\n");
    } else {
        printf("needs %d more\n", marks - 40);
    }
    return 0;
}
`,
    both: prog`
#include <stdio.h>

int main(void) {
    int marks;
    if (scanf("%d", &marks) != 1) return 1;
    if (marks >= 40) {
        printf("pass\n");
    }
    printf("needs %d more\n", 40 - marks);
    return 0;
}
`,
  },
  fare: {
    order: prog`
#include <stdio.h>

int main(void) {
    int age;
    if (scanf("%d", &age) != 1) return 1;
    if (age < 60) {
        printf("20\n");
    } else if (age < 18) {
        printf("10\n");
    } else if (age < 5) {
        printf("0\n");
    } else {
        printf("10\n");
    }
    return 0;
}
`,
    apart: prog`
#include <stdio.h>

int main(void) {
    int age;
    if (scanf("%d", &age) != 1) return 1;
    if (age < 5) {
        printf("0\n");
    }
    if (age < 18) {
        printf("10\n");
    }
    if (age < 60) {
        printf("20\n");
    } else {
        printf("10\n");
    }
    return 0;
}
`,
  },
  days: {
    six: prog`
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
    case 6:
        printf("weekday\n");
        break;
    case 7:
        printf("weekend\n");
        break;
    default:
        printf("no such day\n");
    }
    return 0;
}
`,
    below: prog`
#include <stdio.h>

int main(void) {
    int day;
    if (scanf("%d", &day) != 1) return 1;
    if (day < 6) {
        printf("weekday\n");
    } else if (day < 8) {
        printf("weekend\n");
    } else {
        printf("no such day\n");
    }
    return 0;
}
`,
  },
  bigger: {
    smaller: prog`
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    int bigger = a < b ? a : b;
    printf("%d\n", bigger);
    return 0;
}
`,
    zero: prog`
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    int bigger = a > 0 ? a : b;
    printf("%d\n", bigger);
    return 0;
}
`,
    tie: prog`
#include <stdio.h>

int main(void) {
    int a, b;
    if (scanf("%d %d", &a, &b) != 2) return 1;
    if (a > b) printf("%d\n", a);
    if (b > a) printf("%d\n", b);
    return 0;
}
`,
  },
  door: {
    age: prog`
#include <stdio.h>

int main(void) {
    int ticket, age;
    if (scanf("%d %d", &ticket, &age) != 2) return 1;
    if (age < 18) {
        printf("too young\n");
    } else if (ticket == 1) {
        printf("come in\n");
    } else {
        printf("buy a ticket\n");
    }
    return 0;
}
`,
    edge: prog`
#include <stdio.h>

int main(void) {
    int ticket, age;
    if (scanf("%d %d", &ticket, &age) != 2) return 1;
    if (ticket == 1) {
        if (age > 18) {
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
  },
}
export default slips
