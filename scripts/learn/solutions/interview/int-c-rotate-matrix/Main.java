import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int n = (int) in.nval;
        long[][] m = new long[n][n];
        for (int r = 0; r < n; r++) for (int c = 0; c < n; c++) { in.nextToken(); m[r][c] = (long) in.nval; }
        for (int r = 0; r < n; r++)
            for (int c = r + 1; c < n; c++) { long t = m[r][c]; m[r][c] = m[c][r]; m[c][r] = t; }   // transpose
        for (long[] row : m)
            for (int i = 0, j = n - 1; i < j; i++, j--) { long t = row[i]; row[i] = row[j]; row[j] = t; }   // mirror rows
        StringBuilder sb = new StringBuilder();
        for (long[] row : m) for (int c = 0; c < n; c++) sb.append(row[c]).append(c + 1 < n ? ' ' : '\n');
        System.out.print(sb);
    }
}
