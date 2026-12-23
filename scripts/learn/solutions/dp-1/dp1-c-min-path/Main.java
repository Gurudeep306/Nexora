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
        final long INF = Long.MAX_VALUE / 2;
        long[] row = new long[c];
        Arrays.fill(row, INF);
        row[0] = 0;
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) {
                long x = nl();
                long from = row[j];                     // the cell above (or INF)
                if (j > 0) from = Math.min(from, row[j - 1]);   // the cell on the left
                row[j] = x + from;
            }
        System.out.println(row[c - 1]);
    }
}
