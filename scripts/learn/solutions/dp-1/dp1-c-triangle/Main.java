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
        int n = ni();
        long[][] t = new long[n][];
        for (int i = 0; i < n; i++) { t[i] = new long[i + 1]; for (int j = 0; j <= i; j++) t[i][j] = nl(); }
        long[] best = t[n - 1].clone();             // from the bottom row: the numbers
        for (int i = n - 2; i >= 0; i--)
            for (int j = 0; j <= i; j++)
                best[j] = t[i][j] + Math.min(best[j], best[j + 1]);   // the better child below
        System.out.println(best[0]);
    }
}
