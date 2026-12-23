import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int r = (int) in.nval;
        in.nextToken(); int c = (int) in.nval;
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) { in.nextToken(); g[i][j] = (int) in.nval; }
        boolean row0 = false, col0 = false;
        for (int j = 0; j < c; j++) if (g[0][j] == 0) row0 = true;
        for (int i = 0; i < r; i++) if (g[i][0] == 0) col0 = true;
        for (int i = 1; i < r; i++) for (int j = 1; j < c; j++)
            if (g[i][j] == 0) { g[i][0] = 0; g[0][j] = 0; }       // marks in the first row and column
        for (int i = 1; i < r; i++) for (int j = 1; j < c; j++)
            if (g[i][0] == 0 || g[0][j] == 0) g[i][j] = 0;
        if (row0) for (int j = 0; j < c; j++) g[0][j] = 0;        // the first row and column last
        if (col0) for (int i = 0; i < r; i++) g[i][0] = 0;
        StringBuilder sb = new StringBuilder();
        for (int[] row : g) for (int j = 0; j < c; j++) sb.append(row[j]).append(j + 1 < c ? ' ' : '\n');
        System.out.print(sb);
    }
}
