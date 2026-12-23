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
    static long[] a;

    static long go(int i, long left) {
        if (i == n) return left == 0 ? 1 : 0;
        return go(i + 1, left)               // skip a[i]
             + go(i + 1, left - a[i]);       // take a[i]
    }

    public static void main(String[] args) throws IOException {
        n = ni();
        long T = nl();
        a = new long[n];
        for (int i = 0; i < n; i++) a[i] = nl();
        System.out.println(go(0, T));
    }
}
