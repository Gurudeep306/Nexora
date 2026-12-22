import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, read } from '../in/java'

const solutions: PackSolutions = {
  'col-sums': main(
    read +
      prog`
        for (int c = 0; c < cols; c++) {
            int total = 0;
            for (int r = 0; r < rows; r++) {
                total += g[r][c];
            }
            System.out.println(total);
        }
`,
    'java.util.Scanner',
  ),
  reshape: main(
    prog`
        Scanner in = new Scanner(System.in);
        int width = in.nextInt();
        List<Integer> xs = new ArrayList<>();
        while (in.hasNextInt()) xs.add(in.nextInt());
        for (int i = 0; i < xs.size(); i++) {
            System.out.print(xs.get(i) + " ");
            if ((i + 1) % width == 0) System.out.println();
        }
`,
    'java.util.ArrayList;\nimport java.util.List;\nimport java.util.Scanner',
  ),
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
        System.out.println(br + " " + bc);
`,
    'java.util.Scanner',
  ),
}
export default solutions
