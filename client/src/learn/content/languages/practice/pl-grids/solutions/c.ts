import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  edge: prog`
#include <stdio.h>

int main(void) {
    // This part reads the grid g.
    int rows, cols, g[20][20];
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (scanf("%d", &g[r][c]) != 1) return 1;

    int flowers = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (r == 0 || r == rows - 1 || c == 0 || c == cols - 1) {
                flowers += g[r][c];
            }
        }
    }
    printf("%d\n", flowers);
    return 0;
}
`,
  snake: prog`
#include <stdio.h>

int main(void) {
    // This part reads rows and cols.
    int rows, cols;
    if (scanf("%d %d", &rows, &cols) != 2) return 1;

    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            int house = r * cols + c + 1;
            if (r % 2 == 1) {
                house = r * cols + (cols - c);
            }
            printf("%d ", house);
        }
        printf("\n");
    }
    return 0;
}
`,
  around: prog`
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
    for (int r = row - 1; r <= row + 1; r++) {
        for (int c = col - 1; c <= col + 1; c++) {
            bool inside = r >= 0 && r < rows && c >= 0 && c < cols;
            bool own = r == row && c == col;
            if (inside && !own) {
                taken += room[r][c];
            }
        }
    }
    printf("%d\n", taken);
    return 0;
}
`,
  photo: prog`
#include <stdio.h>

int main(void) {
    // This part reads the grid g.
    int rows, cols, g[20][20];
    if (scanf("%d %d", &rows, &cols) != 2) return 1;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (scanf("%d", &g[r][c]) != 1) return 1;

    for (int c = 0; c < cols; c++) {
        for (int r = rows - 1; r >= 0; r--) {
            printf("%d ", g[r][c]);
        }
        printf("\n");
    }
    return 0;
}
`,
}
export default solutions
