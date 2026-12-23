import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        StreamTokenizer in = new StreamTokenizer(new BufferedInputStream(System.in));
        in.nextToken(); int R = (int) in.nval;
        in.nextToken(); int C = (int) in.nval;
        long[][] m = new long[R][C];
        for (int r = 0; r < R; r++) for (int c = 0; c < C; c++) { in.nextToken(); m[r][c] = (long) in.nval; }
        StringBuilder sb = new StringBuilder();
        int top = 0, bot = R - 1, lf = 0, rt = C - 1;
        while (top <= bot && lf <= rt) {
            for (int c = lf; c <= rt; c++) sb.append(m[top][c]).append(' ');
            for (int r = top + 1; r <= bot; r++) sb.append(m[r][rt]).append(' ');
            if (top < bot) for (int c = rt - 1; c >= lf; c--) sb.append(m[bot][c]).append(' ');   // not a single row
            if (lf < rt) for (int r = bot - 1; r > top; r--) sb.append(m[r][lf]).append(' ');     // not a single column
            top++; bot--; lf++; rt--;
        }
        System.out.println(sb.toString().trim());
    }
}
