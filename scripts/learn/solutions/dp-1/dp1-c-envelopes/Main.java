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
        long[] e = new long[n];
        for (int i = 0; i < n; i++) {
            long w = ni(), h = ni();
            // one sortable key: width ascending, then height descending
            e[i] = w * 2_000_000_001L + (1_000_000_000L - h);
        }
        Arrays.sort(e);
        int[] tails = new int[n];
        int size = 0;
        for (int i = 0; i < n; i++) {
            int h = (int) (1_000_000_000L - e[i] % 2_000_000_001L);
            int lo = 0, hi = size;                  // strict LIS on heights
            while (lo < hi) {
                int mid = (lo + hi) >>> 1;
                if (tails[mid] < h) lo = mid + 1; else hi = mid;
            }
            tails[lo] = h;
            if (lo == size) size++;
        }
        System.out.println(size);
    }
}
