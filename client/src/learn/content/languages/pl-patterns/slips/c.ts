import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Patterns: the wrong programs each task has a reply for, in C. Only the checker reads them. */
const slips: PackSlips = {
  rect: {
    swapped: prog`
#include <stdio.h>

int main(void) {
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 1; r <= cols; r++) {
        for (int c = 1; c <= rows; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
    each: prog`
#include <stdio.h>

int main(void) {
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 1; r <= rows; r++) {
        for (int c = 1; c <= cols; c++) {
            printf("*");
            printf("\n");
        }
    }
    return 0;
}
`,
    short: prog`
#include <stdio.h>

int main(void) {
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 1; r < rows; r++) {
        for (int c = 1; c < cols; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
  },
  down: {
    less: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
    square: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
  },
  pyramid: {
    even: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= 2 * r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
    slope: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= 2 * r - 1; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
    narrow: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n - r; c++) {
            printf(" ");
        }
        for (int c = 1; c <= r; c++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}
`,
  },
  table: {
    plus: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            printf("%4d", r + c);
        }
        printf("\n");
    }
    return 0;
}
`,
    width: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            printf("%d ", r * c);
        }
        printf("\n");
    }
    return 0;
}
`,
    row: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            printf("%4d", r);
        }
        printf("\n");
    }
    return 0;
}
`,
  },
  frame: {
    corners: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if ((r == 1 || r == n) && (c == 1 || c == n)) {
                printf("*");
            } else {
                printf(" ");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
    hole: prog`
#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 1;
    for (int r = 1; r <= n; r++) {
        for (int c = 1; c <= n; c++) {
            if (r == 1 || r == n || c == 1 || c == n) {
                printf("*");
            }
        }
        printf("\n");
    }
    return 0;
}
`,
  },
}
export default slips
