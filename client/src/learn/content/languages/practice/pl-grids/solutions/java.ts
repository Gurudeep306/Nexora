import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  edge: prog`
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
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (r == 0 || r == rows - 1 || c == 0 || c == cols - 1) {
                    flowers += g[r][c];
                }
            }
        }
        System.out.println(flowers);
    }
}
`,
  snake: prog`
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        // This part reads rows and cols.
        Scanner in = new Scanner(System.in);
        int rows = in.nextInt();
        int cols = in.nextInt();

        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                int house = r * cols + c + 1;
                if (r % 2 == 1) {
                    house = r * cols + (cols - c);
                }
                System.out.print(house + " ");
            }
            System.out.println();
        }
    }
}
`,
  around: prog`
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
        for (int r = row - 1; r <= row + 1; r++) {
            for (int c = col - 1; c <= col + 1; c++) {
                boolean inside = r >= 0 && r < rows && c >= 0 && c < cols;
                boolean own = r == row && c == col;
                if (inside && !own) {
                    taken += room[r][c];
                }
            }
        }
        System.out.println(taken);
    }
}
`,
  photo: prog`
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

        for (int c = 0; c < cols; c++) {
            for (int r = rows - 1; r >= 0; r--) {
                System.out.print(g[r][c] + " ");
            }
            System.out.println();
        }
    }
}
`,
}
export default solutions
