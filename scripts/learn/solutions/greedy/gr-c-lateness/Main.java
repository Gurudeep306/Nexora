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
        long[][] j = new long[n][2];                // {time, deadline}
        for (int i = 0; i < n; i++) { j[i][0] = nl(); j[i][1] = nl(); }
        Arrays.sort(j, (x, y) -> Long.compare(x[1], y[1]));   // earliest deadline first
        long clock = 0, worst = 0;
        for (long[] x : j) {
            clock += x[0];
            worst = Math.max(worst, clock - x[1]);
        }
        System.out.println(worst);
    }
}
