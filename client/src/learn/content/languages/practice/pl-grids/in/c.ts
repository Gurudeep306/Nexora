import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'c',
  tasks: {
    edge: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads the grid g.
    int rows, cols, g[20][20];
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (scanf("%d", &g[r][c]) != 1) return 1;

    int flowers = 0;
    // your code here
    printf("%d\n", flowers);
    return 0;
}
`,
      idiom: 'One `if` for every place never counts twice. Four separate loops would need a rule for the corners.',
    },
    snake: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads rows and cols.
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) != 2) return 1;

    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            int house = 0;    // your code here
            printf("%d ", house);
        }
        printf("\n");
    }
    return 0;
}
`,
      idiom: 'No array is needed: one sum turns row and column into the number of the house.',
    },
    around: {
      starter: prog`
#include <stdbool.h>
#include <stdio.h>

int main(void) {
    // This part reads your seat, row and col, and the grid room.
    int row, col;
    if (scanf("%d %d", &row, &col) != 2) return 1;
    int rows, cols, room[20][20];
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (scanf("%d", &room[r][c]) != 1) return 1;

    int taken = 0;
    // your code here
    printf("%d\n", taken);
    return 0;
}
`,
      idiom: 'Nothing in C stops you from reading `room[-1][0]`. The question about the edge has to come first.',
    },
    photo: {
      starter: prog`
#include <stdio.h>

int main(void) {
    // This part reads the grid g.
    int rows, cols, g[20][20];
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (scanf("%d", &g[r][c]) != 1) return 1;

    // your code here
    return 0;
}
`,
      idiom: 'The photo itself never moves. Only the order in which you read it changes.',
    },
  },
}
export default pack
