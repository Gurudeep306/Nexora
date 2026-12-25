import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'java',
  tasks: {
    edge: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the grid g.
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();
        int[][] g = new int[rows][cols];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) g[r][c] = in.nextInt();

        int flowers = 0;
        // your code here
        System.out.println(flowers);
    }
}
`,
      idiom: 'Give a long question a name: `boolean wall = r == 0 || r == rows - 1 || …;` reads better in the `if`.',
    },
    snake: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads rows and cols.
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                int house = 0;    // your code here
                System.out.print(house + " ");
            }
            System.out.println();
        }
    }
}
`,
      idiom: 'Two values, one choice: `int step = r % 2 == 1 ? cols - c : c + 1;`.',
    },
    around: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads your seat, row and col, and the grid room.
        Scanner in = new Scanner(System.in);
        int row = in.nextInt();
        int col = in.nextInt();
        int rows = in.nextInt();
        int cols = in.nextInt();
        int[][] room = new int[rows][cols];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) room[r][c] = in.nextInt();

        int taken = 0;
        // your code here
        System.out.println(taken);
    }
}
`,
      idiom: 'Two named booleans, `inside` and `own`, say more than one long `if`.',
    },
    photo: {
      starter: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads the grid g.
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();
        int[][] g = new int[rows][cols];
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++) g[r][c] = in.nextInt();

        // your code here
    }
}
`,
      idiom: 'To keep the turned photo, fill a second grid: `turned[c][rows - 1 - r] = g[r][c]`.',
    },
  },
}
export default pack
