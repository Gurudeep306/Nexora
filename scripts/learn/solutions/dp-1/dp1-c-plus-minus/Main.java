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
        final long MOD = 1_000_000_007L;
        int n = ni(), t = ni();
        int[] a = new int[n];
        int S = 0;
        for (int i = 0; i < n; i++) { a[i] = ni(); S += a[i]; }
        if (Math.abs(t) > S || (S + t) % 2 != 0) { System.out.println(0); return; }
        int goal = (S + t) / 2;                     // the +-numbers must sum to this
        long[] ways = new long[goal + 1];
        ways[0] = 1;
        for (int x : a)
            for (int s = goal; s >= x; s--) ways[s] = (ways[s] + ways[s - x]) % MOD;
        System.out.println(ways[goal]);
    }
}
