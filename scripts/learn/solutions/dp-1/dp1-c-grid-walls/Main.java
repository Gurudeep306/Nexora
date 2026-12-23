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
        final long MOD = 1_000_000_007L;
        int r = ni(), c = ni();
        long[] row = new long[c];
        row[0] = 1;                                 // one way to stand at the start (if free)
        for (int i = 0; i < r; i++) {
            String s = ns();
            for (int j = 0; j < c; j++) {
                if (s.charAt(j) == '#') row[j] = 0; // no route enters a wall
                else if (j > 0) row[j] = (row[j] + row[j - 1]) % MOD;
            }
        }
        System.out.println(row[c - 1]);
    }
}
