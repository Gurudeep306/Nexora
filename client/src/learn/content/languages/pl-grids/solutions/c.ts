import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, read } from '../in/c'

const solutions: PackSolutions = {
  'col-sums': main(
    read +
      prog`
    for (int c = 0; c < cols; c++) {
        int total = 0;
        for (int r = 0; r < rows; r++) {
            total += g[r][c];
        }
        printf("%d\n", total);
    }
`,
  ),
  reshape: main(prog`
    int width;
    if (scanf("%d", &width) != 1) return 1;
    int xs[100];
    int n = 0;
    while (n < 100 && scanf("%d", &xs[n]) == 1) n++;
    for (int i = 0; i < n; i++) {
        printf("%d ", xs[i]);
        if ((i + 1) % width == 0) printf("\n");
    }
`),
  peak: main(
    read +
      prog`
    int br = 0, bc = 0;
    for (int r = 0; r < rows; r++) {
        for (int c = 0; c < cols; c++) {
            if (g[r][c] > g[br][bc]) {
                br = r;
                bc = c;
            }
        }
    }
    printf("%d %d\n", br, bc);
`,
  ),
}
export default solutions
