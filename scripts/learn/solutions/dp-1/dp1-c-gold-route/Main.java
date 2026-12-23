import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static long nl() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        long x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }
    static int ni() throws IOException { return (int) nl(); }
    static String ns() throws IOException {
        int r = in.read();
        while (r != -1 && r <= ' ') r = in.read();
        StringBuilder sb = new StringBuilder();
        while (r > ' ') { sb.append((char) r); r = in.read(); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        int r = ni(), c = ni();
        long[][] g = new long[r][c], best = new long[r][c];
        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) g[i][j] = nl();
        for (int i = r - 1; i >= 0; i--)            // most gold from (i, j) to the corner
            for (int j = c - 1; j >= 0; j--) {
                long nxt = 0;
                if (i + 1 < r && j + 1 < c) nxt = Math.max(best[i + 1][j], best[i][j + 1]);
                else if (i + 1 < r) nxt = best[i + 1][j];
                else if (j + 1 < c) nxt = best[i][j + 1];
                best[i][j] = g[i][j] + nxt;
            }
        StringBuilder path = new StringBuilder();
        int i = 0, j = 0;
        while (i != r - 1 || j != c - 1) {          // prefer D whenever it stays optimal
            if (i + 1 < r && (j + 1 >= c || best[i + 1][j] >= best[i][j + 1])) { path.append('D'); i++; }
            else { path.append('R'); j++; }
        }
        System.out.println(best[0][0]);
        System.out.println(path);
    }
}
