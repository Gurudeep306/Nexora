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
    static int n;
    static long total, best;
    static long[] a;

    static void go(int i, long s) {             // s = team A's total so far
        if (i == n - 1) { best = Math.min(best, Math.abs(total - 2 * s)); return; }
        go(i + 1, s + a[i]);                    // a[i] joins team A
        go(i + 1, s);                           // a[i] joins team B
    }

    public static void main(String[] args) throws IOException {
        n = ni(); a = new long[n];
        for (int i = 0; i < n; i++) { a[i] = nl(); total += a[i]; }
        best = total;
        go(0, 0);                               // a[n-1] always in team B
        System.out.println(best);
    }
}
