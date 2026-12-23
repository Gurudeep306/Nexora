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
    static long T, best;
    static long[] a;

    static void go(int i, long sum) {
        best = Math.min(best, Math.abs(sum - T));
        if (sum - T >= best || i == n) return;  // sums only grow: no better below
        go(i + 1, sum + a[i]);                  // take a[i]
        go(i + 1, sum);                         // skip a[i]
    }

    public static void main(String[] args) throws IOException {
        n = ni(); T = nl();
        a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        best = T;                               // the empty subset
        go(0, 0);
        System.out.println(best);
    }
}
