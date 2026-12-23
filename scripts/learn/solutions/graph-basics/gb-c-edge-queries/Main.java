import java.io.*;
import java.util.*;

public class Main {
    static DataInputStream in = new DataInputStream(new BufferedInputStream(System.in, 1 << 16));
    static int ni() throws IOException {
        int r = in.read();
        while (r != '-' && (r < '0' || r > '9')) r = in.read();
        boolean neg = r == '-';
        if (neg) r = in.read();
        int x = 0;
        while (r >= '0' && r <= '9') { x = x * 10 + (r - '0'); r = in.read(); }
        return neg ? -x : x;
    }

    static long key(long u, long v) {
        if (u > v) { long t = u; u = v; v = t; }
        return (u << 31) | v; // one 64-bit key per unordered pair
    }

    public static void main(String[] args) throws IOException {
        int n = ni(), m = ni();
        long[] keys = new long[m];
        for (int i = 0; i < m; i++) keys[i] = key(ni(), ni());
        Arrays.sort(keys);
        int q = ni();
        StringBuilder sb = new StringBuilder();
        while (q-- > 0) {
            long k = key(ni(), ni());
            sb.append(Arrays.binarySearch(keys, k) >= 0 ? "YES\n" : "NO\n");
        }
        System.out.print(sb);
    }
}
