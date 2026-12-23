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
        int[] days = new int[n];
        for (int i = 0; i < n; i++) days[i] = ni();
        long p1 = nl(), p7 = nl(), p30 = nl();
        int last = days[n - 1];
        boolean[] travel = new boolean[last + 1];
        for (int d : days) travel[d] = true;
        long[] best = new long[last + 1];
        for (int d = 1; d <= last; d++) {
            if (!travel[d]) { best[d] = best[d - 1]; continue; }
            best[d] = Math.min(best[d - 1] + p1,          // a pass that ends today
                      Math.min(best[Math.max(0, d - 7)] + p7, best[Math.max(0, d - 30)] + p30));
        }
        System.out.println(best[last]);
    }
}
