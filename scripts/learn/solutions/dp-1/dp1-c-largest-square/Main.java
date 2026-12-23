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
        int[] row = new int[c + 1];                 // row[0] is a sentinel 0
        int best = 0;
        for (int i = 0; i < r; i++) {
            String s = ns();
            int diag = 0;                           // old row[j - 1]: the cell up-left
            for (int j = 1; j <= c; j++) {
                int up = row[j];
                row[j] = s.charAt(j - 1) == '1' ? 1 + Math.min(row[j], Math.min(row[j - 1], diag)) : 0;
                diag = up;
                best = Math.max(best, row[j]);
            }
        }
        System.out.println(best);
    }
}
