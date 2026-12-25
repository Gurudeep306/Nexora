import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* The known mistakes of each make, one program each. Only the checker reads this file. */
const slips: PackSlips = {
  doubling: {
    'one-more': prog`
#include <stdio.h>

int main(void) {
    int goal;
    scanf("%d", &goal);

    int money = 1;
    int days = 0;
    while (money <= goal) {
        money *= 2;
        days++;
    }
    printf("%d\n", days);
}
`,
    'prints-money': prog`
#include <stdio.h>

int main(void) {
    int goal;
    scanf("%d", &goal);

    int money = 1;
    int days = 0;
    while (money < goal) {
        money *= 2;
        days++;
    }
    printf("%d\n", money);
}
`,
    'no-update': prog`
#include <stdio.h>

int main(void) {
    int goal;
    scanf("%d", &goal);

    int money = 1;
    int days = 0;
    while (money < goal) {
        days++;
    }
    printf("%d\n", days);
}
`,
  },
  table: {
    'stops-early': prog`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    for (int i = 1; i <= 4; i++) {
        printf("%d\n", n * i);
    }
}
`,
    'from-zero': prog`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    for (int i = 0; i <= 4; i++) {
        printf("%d\n", n * i);
    }
}
`,
    'six-lines': prog`
#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);

    for (int i = 0; i <= 5; i++) {
        printf("%d\n", n * i);
    }
}
`,
  },
  above: {
    'with-30': prog`
#include <stdio.h>

int main(void) {
    int temps[100];
    int n = 0;
    while (n < 100 && scanf("%d", &temps[n]) == 1) n++;

    for (int i = 0; i < n; i++) {
        if (temps[i] >= 30) {
            printf("%d\n", temps[i]);
        }
    }
}
`,
    'first-only': prog`
#include <stdio.h>

int main(void) {
    int temps[100];
    int n = 0;
    while (n < 100 && scanf("%d", &temps[n]) == 1) n++;

    for (int i = 0; i < n; i++) {
        if (temps[i] > 30) {
            printf("%d\n", temps[i]);
            break;
        }
    }
}
`,
    positions: prog`
#include <stdio.h>

int main(void) {
    int temps[100];
    int n = 0;
    while (n < 100 && scanf("%d", &temps[n]) == 1) n++;

    for (int i = 0; i < n; i++) {
        if (temps[i] > 30) {
            printf("%d\n", i);
        }
    }
}
`,
  },
  'first-negative': {
    value: prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    int at = 0;
    for (int i = 0; i < n; i++) {
        if (xs[i] < 0) {
            at = xs[i];
            break;
        }
    }
    if (at != 0) {
        printf("%d\n", at);
    } else {
        printf("none\n");
    }
}
`,
    last: prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    int at = -1;
    for (int i = 0; i < n; i++) {
        if (xs[i] < 0) {
            at = i;
        }
    }
    if (at >= 0) {
        printf("%d\n", at);
    } else {
        printf("none\n");
    }
}
`,
    'from-one': prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    int at = -1;
    for (int i = 0; i < n; i++) {
        if (xs[i] < 0) {
            at = i + 1;
            break;
        }
    }
    if (at >= 0) {
        printf("%d\n", at);
    } else {
        printf("none\n");
    }
}
`,
    'none-each': prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    for (int i = 0; i < n; i++) {
        if (xs[i] < 0) {
            printf("%d\n", i);
            break;
        } else {
            printf("none\n");
        }
    }
}
`,
    'none-after': prog`
#include <stdio.h>

int main(void) {
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;

    for (int i = 0; i < n; i++) {
        if (xs[i] < 0) {
            printf("%d\n", i);
            break;
        }
    }
    printf("none\n");
}
`,
  },
  streak: {
    'all-days': prog`
#include <stdio.h>

int main(void) {
    int days[100];
    int n = 0;
    while (n < 100 && scanf("%d", &days[n]) == 1) n++;

    int now = 0;
    for (int i = 0; i < n; i++) {
        if (days[i] == 1) {
            now++;
        }
    }
    printf("%d\n", now);
}
`,
    'last-one': prog`
#include <stdio.h>

int main(void) {
    int days[100];
    int n = 0;
    while (n < 100 && scanf("%d", &days[n]) == 1) n++;

    int now = 0;
    for (int i = 0; i < n; i++) {
        if (days[i] == 1) {
            now++;
        } else {
            now = 0;
        }
    }
    printf("%d\n", now);
}
`,
  },
}
export default slips
