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
        long[][] cs = new long[n][];                    // (duration, last day)
        for (int i = 0; i < n; i++) cs[i] = new long[]{nl(), nl()};
        Arrays.sort(cs, (a, b) -> Long.compare(a[1], b[1]));
        PriorityQueue<Long> pq = new PriorityQueue<>(Collections.reverseOrder());
        long t = 0;
        for (long[] c : cs) {
            t += c[0]; pq.add(c[0]);
            if (t > c[1]) t -= pq.poll();               // drop the longest course
        }
        System.out.println(pq.size());
    }
}
