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
        long[][] iv = new long[n][2];               // {start, end}
        for (int i = 0; i < n; i++) { iv[i][0] = nl(); iv[i][1] = nl(); }
        Arrays.sort(iv, (a, b) -> Long.compare(a[1], b[1]));   // earliest end first
        int count = 0;
        long last = Long.MIN_VALUE;
        for (long[] x : iv) {
            long s = x[0], e = x[1];
            if (s > last) { count++; last = e; }
        }
        System.out.println(count);
    }
}
