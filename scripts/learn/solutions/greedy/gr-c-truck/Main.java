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
        long cap = nl();
        long[][] b = new long[n][2];                 // {count, units}
        for (int i = 0; i < n; i++) { b[i][0] = nl(); b[i][1] = nl(); }
        Arrays.sort(b, (x, y) -> Long.compare(y[1], x[1]));   // most units per box first
        long total = 0;
        for (long[] k : b) {
            if (cap == 0) break;
            long take = Math.min(k[0], cap);
            total += take * k[1];
            cap -= take;
        }
        System.out.println(total);
    }
}
