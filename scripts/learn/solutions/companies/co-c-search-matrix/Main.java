import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int r = (int) in.nval;
        in.nextToken(); int c = (int) in.nval;
        long[][] g = new long[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) { in.nextToken(); g[i][j] = (long) in.nval; }
        in.nextToken(); int q = (int) in.nval;
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            in.nextToken(); long x = (long) in.nval;
            int i = 0, j = c - 1;                        // top-right corner
            boolean found = false;
            while (i < r && j >= 0) {
                if (g[i][j] == x) { found = true; break; }
                if (g[i][j] > x) j--;                    // this column is too big from here down
                else i++;                                // this row is too small from here left
            }
            sb.append(found ? "YES\n" : "NO\n");
        }
        System.out.print(sb);
    }
}
