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

    static long line(long[] a, int from, int to) {   // houses from .. to - 1
        long prev2 = 0, prev1 = 0;
        for (int i = from; i < to; i++) {
            long cur = Math.max(prev1, prev2 + a[i]);
            prev2 = prev1; prev1 = cur;
        }
        return prev1;
    }

    public static void main(String[] args) throws IOException {
        int n = ni();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        if (n == 1) { System.out.println(a[0]); return; }
        System.out.println(Math.max(line(a, 1, n), line(a, 0, n - 1)));   // leave out first, or last
    }
}
