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
        long s = 0, h = 0, r = 0;               // best ending with swim, hike, read
        for (int d = 0; d < n; d++) {
            long a = nl(), b = nl(), c = nl();
            long ns = a + Math.max(h, r), nh = b + Math.max(s, r), nr = c + Math.max(s, h);
            s = ns; h = nh; r = nr;             // never the same twice in a row
        }
        System.out.println(Math.max(s, Math.max(h, r)));
    }
}
