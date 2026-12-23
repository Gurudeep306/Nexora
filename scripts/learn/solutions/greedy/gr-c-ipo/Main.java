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
        int n = ni(), k = ni();
        long w = nl();
        long[][] pr = new long[n][];                    // (capital needed, profit)
        for (int i = 0; i < n; i++) pr[i] = new long[]{nl(), nl()};
        Arrays.sort(pr, (a, b) -> Long.compare(a[0], b[0]));
        PriorityQueue<Long> pq = new PriorityQueue<>(Collections.reverseOrder());
        int i = 0;
        for (int step = 0; step < k; step++) {
            while (i < n && pr[i][0] <= w) pq.add(pr[i++][1]);
            if (pq.isEmpty()) break;                    // nothing affordable
            w += pq.poll();                             // the biggest profit
        }
        System.out.println(w);
    }
}
